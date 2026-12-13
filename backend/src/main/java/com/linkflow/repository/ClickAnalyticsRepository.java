package com.linkflow.repository;

import com.linkflow.entity.ClickAnalytics;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface ClickAnalyticsRepository extends JpaRepository<ClickAnalytics, Long> {

    long countByShortLinkUserIdAndClickedAtGreaterThanEqual(Long userId, Instant since);

    long countByShortLinkIdAndClickedAtGreaterThanEqual(Long shortLinkId, Instant since);

    @Query("""
            SELECT c.clickedAt FROM ClickAnalytics c
            WHERE c.shortLink.user.id = :userId
              AND c.clickedAt >= :since
            ORDER BY c.clickedAt ASC
            """)
    List<Instant> findClickTimestampsByUserIdSince(@Param("userId") Long userId, @Param("since") Instant since);

    @Query("""
            SELECT c FROM ClickAnalytics c
            JOIN FETCH c.shortLink s
            WHERE s.user.id = :userId
            ORDER BY c.clickedAt DESC
            """)
    List<ClickAnalytics> findRecentClicksByUserId(@Param("userId") Long userId, Pageable pageable);

    @Query("""
            SELECT c FROM ClickAnalytics c
            WHERE c.shortLink.id = :shortLinkId
              AND c.clickedAt >= :since
            ORDER BY c.clickedAt DESC
            """)
    List<ClickAnalytics> findByShortLinkIdSince(@Param("shortLinkId") Long shortLinkId, @Param("since") Instant since);

    @Query("""
            SELECT c FROM ClickAnalytics c
            JOIN FETCH c.shortLink s
            WHERE s.id = :shortLinkId
            ORDER BY c.clickedAt DESC
            """)
    List<ClickAnalytics> findRecentClicksByShortLinkId(@Param("shortLinkId") Long shortLinkId, Pageable pageable);
}
