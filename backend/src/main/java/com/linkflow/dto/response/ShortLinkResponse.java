package com.linkflow.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShortLinkResponse {

    private Long id;
    private String originalUrl;
    private String shortCode;
    private String customAlias;
    private String shortUrl;
    private Instant createdAt;
    private Instant expiresAt;
    private boolean isActive;
    private boolean expired;
    private String status;
    private long totalClicks;
}
