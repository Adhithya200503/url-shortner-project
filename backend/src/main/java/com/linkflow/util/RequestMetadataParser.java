package com.linkflow.util;

import jakarta.servlet.http.HttpServletRequest;

import java.net.URI;
import java.util.Locale;

public final class RequestMetadataParser {

    private RequestMetadataParser() {
    }

    public static String parseBrowser(String userAgent) {
        if (userAgent == null || userAgent.isBlank()) {
            return "Unknown";
        }
        String ua = userAgent.toLowerCase(Locale.ROOT);
        if (ua.contains("edg/") || ua.contains("edge/")) {
            return "Edge";
        }
        if (ua.contains("opr/") || ua.contains("opera")) {
            return "Opera";
        }
        if (ua.contains("chrome/") || ua.contains("crios/")) {
            return "Chrome";
        }
        if (ua.contains("firefox/") || ua.contains("fxios/")) {
            return "Firefox";
        }
        if (ua.contains("safari/") && !ua.contains("chrome/")) {
            return "Safari";
        }
        if (ua.contains("curl") || ua.contains("postman") || ua.contains("httpie")) {
            return "API Client";
        }
        return "Other";
    }

    public static String parseOperatingSystem(String userAgent) {
        if (userAgent == null || userAgent.isBlank()) {
            return "Unknown";
        }
        String ua = userAgent.toLowerCase(Locale.ROOT);
        if (ua.contains("windows")) {
            return "Windows";
        }
        if (ua.contains("iphone") || ua.contains("ipad") || ua.contains("ipod")) {
            return "iOS";
        }
        if (ua.contains("android")) {
            return "Android";
        }
        if (ua.contains("mac os x") || ua.contains("macintosh")) {
            return "macOS";
        }
        if (ua.contains("linux")) {
            return "Linux";
        }
        return "Other";
    }

    public static String normalizeReferrer(String rawReferrer) {
        if (rawReferrer == null || rawReferrer.isBlank()) {
            return "Direct";
        }
        try {
            URI uri = URI.create(rawReferrer.trim());
            String host = uri.getHost();
            if (host != null && !host.isBlank()) {
                return host.length() > 500 ? host.substring(0, 500) : host;
            }
        } catch (Exception ignored) {
            // Fall back to sanitized raw referrer prefix
        }
        String trimmed = rawReferrer.trim();
        return trimmed.length() > 500 ? trimmed.substring(0, 500) : trimmed;
    }

    public static String extractClientIp(HttpServletRequest request) {
        String forwardedFor = request.getHeader("X-Forwarded-For");
        if (forwardedFor != null && !forwardedFor.isBlank()) {
            return forwardedFor.split(",")[0].trim();
        }
        String realIp = request.getHeader("X-Real-IP");
        if (realIp != null && !realIp.isBlank()) {
            return realIp.trim();
        }
        return request.getRemoteAddr();
    }

    public static String anonymizeIp(String ip) {
        if (ip == null || ip.isBlank()) {
            return null;
        }
        String cleanIp = ip.trim();
        if (cleanIp.contains(".")) {
            int lastDot = cleanIp.lastIndexOf('.');
            if (lastDot > 0) {
                return cleanIp.substring(0, lastDot) + ".0";
            }
        }
        if (cleanIp.contains(":")) {
            String[] segments = cleanIp.split(":", -1);
            if (segments.length >= 3) {
                return segments[0] + ":" + segments[1] + ":" + segments[2] + "::";
            }
        }
        return "anonymized";
    }
}
