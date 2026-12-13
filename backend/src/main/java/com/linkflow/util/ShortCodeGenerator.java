package com.linkflow.util;

import java.security.SecureRandom;
import java.util.Locale;
import java.util.Set;

public final class ShortCodeGenerator {

    private static final String BASE62_ALPHABET =
            "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    private static final int DEFAULT_LENGTH = 7;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private static final Set<String> RESERVED_CODES = Set.of(
            "api", "auth", "urls", "analytics", "users", "profile", "settings",
            "dashboard", "links", "create", "login", "register", "logout",
            "swagger-ui", "swagger-ui.html", "v3", "actuator", "health", "error",
            "favicon.ico", "robots.txt", "sitemap.xml", "assets", "static"
    );

    private ShortCodeGenerator() {
    }

    public static String generateCode() {
        return generateCode(DEFAULT_LENGTH);
    }

    public static String generateCode(int length) {
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            sb.append(BASE62_ALPHABET.charAt(SECURE_RANDOM.nextInt(BASE62_ALPHABET.length())));
        }
        String code = sb.toString();
        return isReserved(code) ? generateCode(length) : code;
    }

    public static boolean isReserved(String code) {
        if (code == null) {
            return false;
        }
        return RESERVED_CODES.contains(code.trim().toLowerCase(Locale.ROOT));
    }
}
