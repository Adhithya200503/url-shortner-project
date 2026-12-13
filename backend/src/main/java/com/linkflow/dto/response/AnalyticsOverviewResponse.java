package com.linkflow.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsOverviewResponse {

    private long totalLinks;
    private long activeLinks;
    private long expiredLinks;
    private long inactiveLinks;
    private long totalClicks;
    private long clicksToday;
    private long clicksThisWeek;
    private long clicksThisMonth;
    private List<DailyClickPoint> dailyClicks;
    private List<ShortLinkResponse> topLinks;
    private List<ShortLinkResponse> recentLinks;
    private List<RecentClickResponse> recentClicks;
}
