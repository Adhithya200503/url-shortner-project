package com.linkflow.util;

import com.linkflow.exception.BadRequestException;

import java.net.InetAddress;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.Locale;

public final class UrlValidator {

    private static final int MAX_URL_LENGTH = 2048;

    private UrlValidator() {
    }

    public static String validateAndNormalize(String rawUrl) {
        if (rawUrl == null || rawUrl.isBlank()) {
            throw new BadRequestException("Original URL is required");
        }

        String trimmed = rawUrl.trim();
        if (trimmed.length() > MAX_URL_LENGTH) {
            throw new BadRequestException("URL must not exceed 2048 characters");
        }

        for (int i = 0; i < trimmed.length(); i++) {
            char c = trimmed.charAt(i);
            if (Character.isISOControl(c) || Character.isWhitespace(c)) {
                throw new BadRequestException("URL must not contain whitespace or control characters");
            }
        }

        URI uri;
        try {
            uri = new URI(trimmed);
        } catch (URISyntaxException ex) {
            throw new BadRequestException("Please enter a valid HTTP or HTTPS URL");
        }

        String scheme = uri.getScheme();
        if (scheme == null) {
            throw new BadRequestException("URL must start with http:// or https://");
        }

        String normalizedScheme = scheme.toLowerCase(Locale.ROOT);
        if (!"http".equals(normalizedScheme) && !"https".equals(normalizedScheme)) {
            throw new BadRequestException("Only http:// and https:// URLs are supported");
        }

        if (uri.getRawUserInfo() != null) {
            throw new BadRequestException("URLs containing embedded credentials are not allowed");
        }

        String host = uri.getHost();
        if (host == null || host.isBlank()) {
            throw new BadRequestException("URL must contain a valid hostname");
        }

        return uri.toASCIIString();
    }

    /**
     * Guards against SSRF if server-side URL preview fetching is added in the future.
     */
    public static boolean isSafeForServerFetch(URI uri) {
        if (uri == null || uri.getHost() == null) {
            return false;
        }
        String scheme = uri.getScheme();
        if (scheme == null || (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme))) {
            return false;
        }
        try {
            InetAddress[] addresses = InetAddress.getAllByName(uri.getHost());
            for (InetAddress addr : addresses) {
                if (addr.isAnyLocalAddress()
                        || addr.isLoopbackAddress()
                        || addr.isLinkLocalAddress()
                        || addr.isSiteLocalAddress()
                        || addr.isMulticastAddress()) {
                    return false;
                }
            }
            return addresses.length > 0;
        } catch (Exception ex) {
            return false;
        }
    }
}
