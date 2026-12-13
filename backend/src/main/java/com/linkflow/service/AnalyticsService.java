package com.linkflow.service;

import com.linkflow.dto.response.AnalyticsOverviewResponse;
import com.linkflow.dto.response.BreakdownItem;
import com.linkflow.dto.response.DailyClickPoint;
import com.linkflow.dto.response.LinkAnalyticsResponse;
import com.linkflow.dto.response.RecentClickResponse;
import com.linkflow.dto.response.ShortLinkResponse;
import com.linkflow.entity.ClickAnalytics;
import com.linkflow.entity.ShortLink;
import com.linkflow.repository.ClickAnalyticsRepository;
import com.linkflow.repository.ShortLinkRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private static final int MIN_RANGE_DAYS = 7;
    private static final int MAX_RANGE_DAYS = 90;

    private final ShortLinkRepository shortLinkRepository;
    private final ClickAnalyticsRepository clickAnalyticsRepository;
    private final ShortLinkService shortLinkService;

    @Transactional(readOnly = true)
    public AnalyticsOverviewResponse getOverview(Long userId, int days) {
        int safeDays = clampDays(days);
        Instant now = Instant.now();
        LocalDate todayUtc = LocalDate.now(ZoneOffset.UTC);

        Instant todayStart = todayUtc.atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant weekStart = todayUtc.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY))
                .atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant monthStart = todayUtc.withDayOfMonth(1).atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant rangeStart = todayUtc.minusDays(safeDays - 1L).atStartOfDay(ZoneOffset.UTC).toInstant();

        long totalLinks = shortLinkRepository.countByUserId(userId);
        long activeLinks = shortLinkRepository.countActiveLinks(userId, now);
        long expiredLinks = shortLinkRepository.countExpiredLinks(userId, now);
        long inactiveLinks = Math.max(0L, totalLinks - activeLinks - expiredLinks);
        long totalClicks = shortLinkRepository.sumTotalClicksByUserId(userId);

        long clicksToday = clickAnalyticsRepository.countByShortLinkUserIdAndClickedAtGreaterThanEqual(userId, todayStart);
        long clicksThisWeek = clickAnalyticsRepository.countByShortLinkUserIdAndClickedAtGreaterThanEqual(userId, weekStart);
        long clicksThisMonth = clickAnalyticsRepository.countByShortLinkUserIdAndClickedAtGreaterThanEqual(userId, monthStart);

        List<Instant> timestamps = clickAnalyticsRepository.findClickTimestampsByUserIdSince(userId, rangeStart);
        List<DailyClickPoint> dailyClicks = buildDailySeries(timestamps, todayUtc, safeDays);

        List<ShortLinkResponse> topLinks = shortLinkRepository
                .findTop5ByUserIdOrderByTotalClicksDescCreatedAtDesc(userId)
                .stream()
                .map(shortLinkService::toResponse)
                .toList();

        List<ShortLinkResponse> recentLinks = shortLinkRepository
                .findTop5ByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(shortLinkService::toResponse)
                .toList();

        List<RecentClickResponse> recentClicks = clickAnalyticsRepository
                .findRecentClicksByUserId(userId, PageRequest.of(0, 12))
                .stream()
                .map(this::toRecentClickResponse)
                .toList();

        return AnalyticsOverviewResponse.builder()
                .totalLinks(totalLinks)
                .activeLinks(activeLinks)
                .expiredLinks(expiredLinks)
                .inactiveLinks(inactiveLinks)
                .totalClicks(totalClicks)
                .clicksToday(clicksToday)
                .clicksThisWeek(clicksThisWeek)
                .clicksThisMonth(clicksThisMonth)
                .dailyClicks(dailyClicks)
                .topLinks(topLinks)
                .recentLinks(recentLinks)
                .recentClicks(recentClicks)
                .build();
    }

    @Transactional(readOnly = true)
    public LinkAnalyticsResponse getLinkAnalytics(Long userId, String shortCode, int days) {
        int safeDays = clampDays(days);
        ShortLink link = shortLinkService.findOwnedLinkByShortCode(userId, shortCode);
        LocalDate todayUtc = LocalDate.now(ZoneOffset.UTC);

        Instant todayStart = todayUtc.atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant weekStart = todayUtc.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY))
                .atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant monthStart = todayUtc.withDayOfMonth(1).atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant rangeStart = todayUtc.minusDays(safeDays - 1L).atStartOfDay(ZoneOffset.UTC).toInstant();

        long clicksToday = clickAnalyticsRepository.countByShortLinkIdAndClickedAtGreaterThanEqual(link.getId(), todayStart);
        long clicksThisWeek = clickAnalyticsRepository.countByShortLinkIdAndClickedAtGreaterThanEqual(link.getId(), weekStart);
        long clicksThisMonth = clickAnalyticsRepository.countByShortLinkIdAndClickedAtGreaterThanEqual(link.getId(), monthStart);

        List<ClickAnalytics> clicksInRange = clickAnalyticsRepository.findByShortLinkIdSince(link.getId(), rangeStart);
        List<DailyClickPoint> dailyClicks = buildDailySeries(
                clicksInRange.stream().map(ClickAnalytics::getClickedAt).toList(),
                todayUtc,
                safeDays
        );

        List<BreakdownItem> browsers = buildBreakdown(clicksInRange.stream().map(ClickAnalytics::getBrowser).toList());
        List<BreakdownItem> operatingSystems = buildBreakdown(
                clicksInRange.stream().map(ClickAnalytics::getOperatingSystem).toList()
        );
        List<BreakdownItem> referrers = buildBreakdown(clicksInRange.stream().map(ClickAnalytics::getReferrer).toList());

        List<RecentClickResponse> recentClicks = clickAnalyticsRepository
                .findRecentClicksByShortLinkId(link.getId(), PageRequest.of(0, 15))
                .stream()
                .map(this::toRecentClickResponse)
                .toList();

        return LinkAnalyticsResponse.builder()
                .link(shortLinkService.toResponse(link))
                .totalClicks(link.getTotalClicks())
                .clicksToday(clicksToday)
                .clicksThisWeek(clicksThisWeek)
                .clicksThisMonth(clicksThisMonth)
                .dailyClicks(dailyClicks)
                .browsers(browsers)
                .operatingSystems(operatingSystems)
                .referrers(referrers)
                .recentClicks(recentClicks)
                .build();
    }

    @Transactional(readOnly = true)
    public List<DailyClickPoint> getLinkDailyClicks(Long userId, String shortCode, int days) {
        int safeDays = clampDays(days);
        ShortLink link = shortLinkService.findOwnedLinkByShortCode(userId, shortCode);
        LocalDate todayUtc = LocalDate.now(ZoneOffset.UTC);
        Instant rangeStart = todayUtc.minusDays(safeDays - 1L).atStartOfDay(ZoneOffset.UTC).toInstant();

        List<ClickAnalytics> clicks = clickAnalyticsRepository.findByShortLinkIdSince(link.getId(), rangeStart);
        return buildDailySeries(
                clicks.stream().map(ClickAnalytics::getClickedAt).toList(),
                todayUtc,
                safeDays
        );
    }

    private List<DailyClickPoint> buildDailySeries(List<Instant> timestamps, LocalDate todayUtc, int days) {
        Map<LocalDate, Long> countsByDate = new LinkedHashMap<>();
        LocalDate startDate = todayUtc.minusDays(days - 1L);
        for (int i = 0; i < days; i++) {
            countsByDate.put(startDate.plusDays(i), 0L);
        }

        for (Instant ts : timestamps) {
            LocalDate date = ts.atZone(ZoneOffset.UTC).toLocalDate();
            if (countsByDate.containsKey(date)) {
                countsByDate.computeIfPresent(date, (d, count) -> count + 1L);
            }
        }

        List<DailyClickPoint> series = new ArrayList<>(days);
        for (Map.Entry<LocalDate, Long> entry : countsByDate.entrySet()) {
            series.add(new DailyClickPoint(entry.getKey().toString(), entry.getValue()));
        }
        return series;
    }

    private List<BreakdownItem> buildBreakdown(List<String> values) {
        Map<String, Long> grouped = values.stream()
                .map(v -> (v == null || v.isBlank()) ? "Unknown" : v)
                .collect(Collectors.groupingBy(v -> v, Collectors.counting()));

        return grouped.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(8)
                .map(entry -> new BreakdownItem(entry.getKey(), entry.getValue()))
                .toList();
    }

    private RecentClickResponse toRecentClickResponse(ClickAnalytics click) {
        return RecentClickResponse.builder()
                .shortCode(click.getShortLink().getShortCode())
                .originalUrl(click.getShortLink().getOriginalUrl())
                .clickedAt(click.getClickedAt())
                .referrer(click.getReferrer() != null ? click.getReferrer() : "Direct")
                .browser(click.getBrowser() != null ? click.getBrowser() : "Unknown")
                .operatingSystem(click.getOperatingSystem() != null ? click.getOperatingSystem() : "Unknown")
                .build();
    }

    private int clampDays(int days) {
        return Math.min(Math.max(days, MIN_RANGE_DAYS), MAX_RANGE_DAYS);
    }
}
