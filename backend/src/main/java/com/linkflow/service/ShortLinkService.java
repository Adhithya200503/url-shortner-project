package com.linkflow.service;

import com.linkflow.config.AppProperties;
import com.linkflow.dto.request.CreateShortLinkRequest;
import com.linkflow.dto.request.UpdateShortLinkRequest;
import com.linkflow.dto.response.AliasAvailabilityResponse;
import com.linkflow.dto.response.PagedResponse;
import com.linkflow.dto.response.ShortLinkResponse;
import com.linkflow.entity.ShortLink;
import com.linkflow.entity.User;
import com.linkflow.exception.BadRequestException;
import com.linkflow.exception.DuplicateResourceException;
import com.linkflow.exception.ForbiddenException;
import com.linkflow.exception.ResourceNotFoundException;
import com.linkflow.repository.ShortLinkRepository;
import com.linkflow.repository.UserRepository;
import com.linkflow.util.ShortCodeGenerator;
import com.linkflow.util.UrlValidator;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class ShortLinkService {

    private static final int MAX_GENERATION_ATTEMPTS = 5;
    private static final Pattern ALIAS_PATTERN = Pattern.compile("^[a-zA-Z0-9_-]{3,50}$");
    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "createdAt", "totalClicks", "expiresAt", "shortCode"
    );

    private final ShortLinkRepository shortLinkRepository;
    private final UserRepository userRepository;
    private final AppProperties appProperties;

    @Transactional
    public ShortLinkResponse createShortLink(Long userId, CreateShortLinkRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String normalizedUrl = UrlValidator.validateAndNormalize(request.getOriginalUrl());
        Instant now = Instant.now();
        if (request.getExpiresAt() != null && !request.getExpiresAt().isAfter(now)) {
            throw new BadRequestException("Expiration date must be in the future");
        }

        String customAlias = normalizeOptionalAlias(request.getCustomAlias());
        if (customAlias != null) {
            validateAlias(customAlias, null);
            ShortLink link = ShortLink.builder()
                    .user(user)
                    .originalUrl(normalizedUrl)
                    .shortCode(customAlias)
                    .customAlias(customAlias)
                    .expiresAt(request.getExpiresAt())
                    .isActive(true)
                    .totalClicks(0L)
                    .build();
            try {
                return toResponse(shortLinkRepository.saveAndFlush(link));
            } catch (DataIntegrityViolationException ex) {
                throw new DuplicateResourceException("Custom alias '" + customAlias + "' is already taken");
            }
        }

        for (int attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
            String candidate = ShortCodeGenerator.generateCode();
            if (shortLinkRepository.existsByShortCode(candidate)) {
                continue;
            }
            ShortLink link = ShortLink.builder()
                    .user(user)
                    .originalUrl(normalizedUrl)
                    .shortCode(candidate)
                    .customAlias(null)
                    .expiresAt(request.getExpiresAt())
                    .isActive(true)
                    .totalClicks(0L)
                    .build();
            try {
                return toResponse(shortLinkRepository.saveAndFlush(link));
            } catch (DataIntegrityViolationException ignored) {
                // Retry with a newly generated short code on concurrent collision
            }
        }
        throw new IllegalStateException("Unable to generate a unique short code. Please try again.");
    }

    @Transactional(readOnly = true)
    public AliasAvailabilityResponse checkAliasAvailability(String rawAlias, Long excludeLinkId) {
        String alias = normalizeOptionalAlias(rawAlias);
        if (alias == null) {
            return AliasAvailabilityResponse.builder()
                    .alias("")
                    .available(false)
                    .message("Please enter an alias to check")
                    .build();
        }
        if (!ALIAS_PATTERN.matcher(alias).matches()) {
            return AliasAvailabilityResponse.builder()
                    .alias(alias)
                    .available(false)
                    .message("Alias must be 3-50 characters using letters, numbers, hyphens, or underscores")
                    .build();
        }
        if (ShortCodeGenerator.isReserved(alias)) {
            return AliasAvailabilityResponse.builder()
                    .alias(alias)
                    .available(false)
                    .message("This alias is reserved by LinkFlow")
                    .build();
        }

        boolean taken = excludeLinkId == null
                ? (shortLinkRepository.existsByShortCode(alias) || shortLinkRepository.existsByCustomAlias(alias))
                : (shortLinkRepository.existsByShortCodeAndIdNot(alias, excludeLinkId)
                || shortLinkRepository.existsByCustomAliasAndIdNot(alias, excludeLinkId));

        return AliasAvailabilityResponse.builder()
                .alias(alias)
                .available(!taken)
                .message(taken ? "This custom alias is already in use" : "This custom alias is available")
                .build();
    }

    @Transactional(readOnly = true)
    public PagedResponse<ShortLinkResponse> getUserLinks(
            Long userId,
            String search,
            String status,
            int page,
            int size,
            String sortBy,
            String sortDir
    ) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        String safeSortBy = ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "createdAt";
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(direction, safeSortBy));

        Instant now = Instant.now();
        String normalizedSearch = (search != null && !search.isBlank()) ? search.trim().toLowerCase(Locale.ROOT) : null;
        String normalizedStatus = (status != null && !status.isBlank()) ? status.trim().toUpperCase(Locale.ROOT) : "ALL";

        Specification<ShortLink> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("user").get("id"), userId));

            if (normalizedSearch != null) {
                String pattern = "%" + normalizedSearch + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("originalUrl")), pattern),
                        cb.like(cb.lower(root.get("shortCode")), pattern),
                        cb.like(cb.lower(cb.coalesce(root.get("customAlias"), "")), pattern)
                ));
            }

            switch (normalizedStatus) {
                case "ACTIVE" -> {
                    predicates.add(cb.isTrue(root.get("isActive")));
                    predicates.add(cb.or(
                            cb.isNull(root.get("expiresAt")),
                            cb.greaterThan(root.get("expiresAt"), now)
                    ));
                }
                case "INACTIVE" -> predicates.add(cb.isFalse(root.get("isActive")));
                case "EXPIRED" -> {
                    predicates.add(cb.isNotNull(root.get("expiresAt")));
                    predicates.add(cb.lessThanOrEqualTo(root.get("expiresAt"), now));
                }
                default -> {
                    // ALL
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<ShortLink> result = shortLinkRepository.findAll(spec, pageable);
        return PagedResponse.<ShortLinkResponse>builder()
                .content(result.getContent().stream().map(this::toResponse).toList())
                .page(result.getNumber())
                .size(result.getSize())
                .totalElements(result.getTotalElements())
                .totalPages(result.getTotalPages())
                .first(result.isFirst())
                .last(result.isLast())
                .build();
    }

    @Transactional(readOnly = true)
    public ShortLinkResponse getLinkById(Long userId, Long linkId) {
        ShortLink link = findOwnedLink(userId, linkId);
        return toResponse(link);
    }

    @Transactional
    public ShortLinkResponse updateLink(Long userId, Long linkId, UpdateShortLinkRequest request) {
        ShortLink link = findOwnedLink(userId, linkId);
        String normalizedUrl = UrlValidator.validateAndNormalize(request.getOriginalUrl());

        Instant newExpiry = request.getExpiresAt();
        if (newExpiry != null && !Objects.equals(newExpiry, link.getExpiresAt()) && !newExpiry.isAfter(Instant.now())) {
            throw new BadRequestException("Expiration date must be in the future");
        }

        String requestedAlias = normalizeOptionalAlias(request.getCustomAlias());
        if (requestedAlias != null) {
            if (!requestedAlias.equals(link.getCustomAlias())) {
                validateAlias(requestedAlias, link.getId());
                link.setCustomAlias(requestedAlias);
                link.setShortCode(requestedAlias);
            }
        } else if (link.getCustomAlias() != null) {
            // Custom alias was cleared by the owner; generate a fresh random short code
            link.setCustomAlias(null);
            link.setShortCode(generateUniqueCode());
        }

        link.setOriginalUrl(normalizedUrl);
        link.setExpiresAt(newExpiry);

        try {
            return toResponse(shortLinkRepository.saveAndFlush(link));
        } catch (DataIntegrityViolationException ex) {
            throw new DuplicateResourceException("Custom alias '" + requestedAlias + "' is already taken");
        }
    }

    @Transactional
    public ShortLinkResponse updateLinkStatus(Long userId, Long linkId, boolean active) {
        ShortLink link = findOwnedLink(userId, linkId);
        link.setActive(active);
        return toResponse(shortLinkRepository.save(link));
    }

    @Transactional
    public void deleteLink(Long userId, Long linkId) {
        ShortLink link = findOwnedLink(userId, linkId);
        shortLinkRepository.delete(link);
    }

    public ShortLink findOwnedLink(Long userId, Long linkId) {
        ShortLink link = shortLinkRepository.findById(linkId)
                .orElseThrow(() -> new ResourceNotFoundException("Short link not found"));
        if (!link.getUser().getId().equals(userId)) {
            throw new ForbiddenException("You do not have permission to access this link");
        }
        return link;
    }

    public ShortLink findOwnedLinkByShortCode(Long userId, String shortCode) {
        ShortLink link = shortLinkRepository.findByShortCode(shortCode)
                .orElseThrow(() -> new ResourceNotFoundException("Short link not found"));
        if (!link.getUser().getId().equals(userId)) {
            throw new ForbiddenException("You do not have permission to access analytics for this link");
        }
        return link;
    }

    public ShortLinkResponse toResponse(ShortLink link) {
        Instant now = Instant.now();
        boolean expired = link.isExpiredAt(now);
        String status;
        if (!link.isActive()) {
            status = "INACTIVE";
        } else if (expired) {
            status = "EXPIRED";
        } else {
            status = "ACTIVE";
        }

        String baseUrl = appProperties.getBaseUrl();
        if (baseUrl.endsWith("/")) {
            baseUrl = baseUrl.substring(0, baseUrl.length() - 1);
        }

        return ShortLinkResponse.builder()
                .id(link.getId())
                .originalUrl(link.getOriginalUrl())
                .shortCode(link.getShortCode())
                .customAlias(link.getCustomAlias())
                .shortUrl(baseUrl + "/" + link.getShortCode())
                .createdAt(link.getCreatedAt())
                .expiresAt(link.getExpiresAt())
                .isActive(link.isActive())
                .expired(expired)
                .status(status)
                .totalClicks(link.getTotalClicks())
                .build();
    }

    private String normalizeOptionalAlias(String rawAlias) {
        if (rawAlias == null) {
            return null;
        }
        String trimmed = rawAlias.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private void validateAlias(String alias, Long excludeLinkId) {
        if (!ALIAS_PATTERN.matcher(alias).matches()) {
            throw new BadRequestException(
                    "Custom alias must be 3-50 characters and contain only letters, numbers, hyphens, and underscores"
            );
        }
        if (ShortCodeGenerator.isReserved(alias)) {
            throw new BadRequestException("Custom alias '" + alias + "' is reserved and cannot be used");
        }

        boolean exists = excludeLinkId == null
                ? (shortLinkRepository.existsByShortCode(alias) || shortLinkRepository.existsByCustomAlias(alias))
                : (shortLinkRepository.existsByShortCodeAndIdNot(alias, excludeLinkId)
                || shortLinkRepository.existsByCustomAliasAndIdNot(alias, excludeLinkId));
        if (exists) {
            throw new DuplicateResourceException("Custom alias '" + alias + "' is already taken");
        }
    }

    private String generateUniqueCode() {
        for (int i = 0; i < MAX_GENERATION_ATTEMPTS; i++) {
            String candidate = ShortCodeGenerator.generateCode();
            if (!shortLinkRepository.existsByShortCode(candidate)) {
                return candidate;
            }
        }
        throw new IllegalStateException("Unable to generate a unique short code");
    }
}
