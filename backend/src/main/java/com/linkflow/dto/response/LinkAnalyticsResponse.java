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
public class LinkAnalyticsResponse {

    private ShortLinkResponse link;
    private long totalClicks;
    private long clicksToday;
    private long clicksThisWeek;
    private long clicksThisMonth;
    private List<DailyClickPoint> dailyClicks;
    private List<BreakdownItem> browsers;
    private List<BreakdownItem> operatingSystems;
    private List<BreakdownItem> referrers;
    private List<RecentClickResponse> recentClicks;
}
