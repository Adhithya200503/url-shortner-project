package com.linkflow.controller;

import com.linkflow.dto.request.CreateShortLinkRequest;
import com.linkflow.dto.request.UpdateLinkStatusRequest;
import com.linkflow.dto.request.UpdateShortLinkRequest;
import com.linkflow.dto.response.AliasAvailabilityResponse;
import com.linkflow.dto.response.PagedResponse;
import com.linkflow.dto.response.ShortLinkResponse;
import com.linkflow.security.UserPrincipal;
import com.linkflow.service.ShortLinkService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/urls")
@RequiredArgsConstructor
@Tag(name = "Short Links", description = "Create, inspect, update, toggle, and delete shortened URLs")
public class ShortLinkController {

    private final ShortLinkService shortLinkService;

    @PostMapping("/shorten")
    @Operation(summary = "Create a new shortened URL")
    public ResponseEntity<ShortLinkResponse> createShortLink(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateShortLinkRequest request
    ) {
        ShortLinkResponse created = shortLinkService.createShortLink(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/check-alias")
    @Operation(summary = "Check custom alias availability")
    public ResponseEntity<AliasAvailabilityResponse> checkAliasAvailability(
            @RequestParam String alias,
            @RequestParam(required = false) Long excludeId
    ) {
        return ResponseEntity.ok(shortLinkService.checkAliasAvailability(alias, excludeId));
    }

    @GetMapping
    @Operation(summary = "List authenticated user's shortened URLs")
    public ResponseEntity<PagedResponse<ShortLinkResponse>> getUserLinks(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "ALL") String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        return ResponseEntity.ok(
                shortLinkService.getUserLinks(principal.getId(), search, status, page, size, sortBy, sortDir)
        );
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get details for a single short link owned by the user")
    public ResponseEntity<ShortLinkResponse> getLinkById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(shortLinkService.getLinkById(principal.getId(), id));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update destination URL, custom alias, or expiration date")
    public ResponseEntity<ShortLinkResponse> updateLink(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateShortLinkRequest request
    ) {
        return ResponseEntity.ok(shortLinkService.updateLink(principal.getId(), id, request));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Activate or deactivate a short link")
    public ResponseEntity<ShortLinkResponse> updateLinkStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateLinkStatusRequest request
    ) {
        return ResponseEntity.ok(shortLinkService.updateLinkStatus(principal.getId(), id, request.getIsActive()));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a short link")
    public ResponseEntity<Void> deleteLink(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        shortLinkService.deleteLink(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
