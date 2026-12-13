package com.linkflow.controller;

import com.linkflow.dto.response.AnalyticsOverviewResponse;
import com.linkflow.dto.response.DailyClickPoint;
import com.linkflow.dto.response.LinkAnalyticsResponse;
import com.linkflow.security.UserPrincipal;
import com.linkflow.service.AnalyticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
@Tag(name = "Analytics", description = "Click metrics, daily trends, and link performance statistics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/overview")
    @Operation(summary = "Get account-wide analytics overview")
    public ResponseEntity<AnalyticsOverviewResponse> getOverview(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "30") int days
    ) {
        return ResponseEntity.ok(analyticsService.getOverview(principal.getId(), days));
    }

    @GetMapping("/{shortCode}")
    @Operation(summary = "Get detailed analytics for a specific short link")
    public ResponseEntity<LinkAnalyticsResponse> getLinkAnalytics(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String shortCode,
            @RequestParam(defaultValue = "30") int days
    ) {
        return ResponseEntity.ok(analyticsService.getLinkAnalytics(principal.getId(), shortCode, days));
    }

    @GetMapping("/{shortCode}/daily")
    @Operation(summary = "Get daily click trend for a specific short link")
    public ResponseEntity<List<DailyClickPoint>> getLinkDailyClicks(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String shortCode,
            @RequestParam(defaultValue = "30") int days
    ) {
        return ResponseEntity.ok(analyticsService.getLinkDailyClicks(principal.getId(), shortCode, days));
    }
}
