package com.linkflow.service;

import com.linkflow.entity.ClickAnalytics;
import com.linkflow.entity.ShortLink;
import com.linkflow.exception.LinkUnavailableException;
import com.linkflow.exception.ResourceNotFoundException;
import com.linkflow.repository.ClickAnalyticsRepository;
import com.linkflow.repository.ShortLinkRepository;
import com.linkflow.util.RequestMetadataParser;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class RedirectService {

    private final ShortLinkRepository shortLinkRepository;
    private final ClickAnalyticsRepository clickAnalyticsRepository;

    @Transactional
    public String resolveAndRecordClick(String shortCode, HttpServletRequest request) {
        ShortLink link = shortLinkRepository.findByShortCode(shortCode)
                .orElseThrow(() -> new ResourceNotFoundException("Short link not found"));

        if (!link.isActive()) {
            throw new LinkUnavailableException("This short link has been deactivated by its owner");
        }

        Instant now = Instant.now();
        if (link.isExpiredAt(now)) {
            throw new LinkUnavailableException("This short link has expired");
        }

        shortLinkRepository.incrementTotalClicks(link.getId());

        String userAgent = request.getHeader("User-Agent");
        String rawReferrer = request.getHeader("Referer");
        String clientIp = RequestMetadataParser.extractClientIp(request);

        ClickAnalytics click = ClickAnalytics.builder()
                .shortLink(link)
                .clickedAt(now)
                .referrer(RequestMetadataParser.normalizeReferrer(rawReferrer))
                .browser(RequestMetadataParser.parseBrowser(userAgent))
                .operatingSystem(RequestMetadataParser.parseOperatingSystem(userAgent))
                .anonymizedIp(RequestMetadataParser.anonymizeIp(clientIp))
                .build();

        clickAnalyticsRepository.save(click);

        return link.getOriginalUrl();
    }
}
