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
public class RecentClickResponse {

    private String shortCode;
    private String originalUrl;
    private Instant clickedAt;
    private String referrer;
    private String browser;
    private String operatingSystem;
}
