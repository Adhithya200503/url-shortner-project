package com.linkflow.repository;

import com.linkflow.entity.ShortLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface ShortLinkRepository extends JpaRepository<ShortLink, Long>, JpaSpecificationExecutor<ShortLink> {

    Optional<ShortLink> findByShortCode(String shortCode);

    Optional<ShortLink> findByIdAndUserId(Long id, Long userId);

    Optional<ShortLink> findByShortCodeAndUserId(String shortCode, Long userId);

    boolean existsByShortCode(String shortCode);

    boolean existsByCustomAlias(String customAlias);

    boolean existsByShortCodeAndIdNot(String shortCode, Long id);

    boolean existsByCustomAliasAndIdNot(String customAlias, Long id);

    long countByUserId(Long userId);

    @Query("""
            SELECT COUNT(s) FROM ShortLink s
            WHERE s.user.id = :userId
              AND s.isActive = true
              AND (s.expiresAt IS NULL OR s.expiresAt > :now)
            """)
    long countActiveLinks(@Param("userId") Long userId, @Param("now") Instant now);

    @Query("""
            SELECT COUNT(s) FROM ShortLink s
            WHERE s.user.id = :userId
              AND s.expiresAt IS NOT NULL
              AND s.expiresAt <= :now
            """)
    long countExpiredLinks(@Param("userId") Long userId, @Param("now") Instant now);

    @Query("SELECT COALESCE(SUM(s.totalClicks), 0) FROM ShortLink s WHERE s.user.id = :userId")
    long sumTotalClicksByUserId(@Param("userId") Long userId);

    List<ShortLink> findTop5ByUserIdOrderByTotalClicksDescCreatedAtDesc(Long userId);

    List<ShortLink> findTop5ByUserIdOrderByCreatedAtDesc(Long userId);

    @Modifying
    @Query("UPDATE ShortLink s SET s.totalClicks = s.totalClicks + 1 WHERE s.id = :id")
    int incrementTotalClicks(@Param("id") Long id);
}
