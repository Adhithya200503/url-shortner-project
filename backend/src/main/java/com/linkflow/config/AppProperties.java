package com.linkflow.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

@Getter
@Setter
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private String baseUrl = "http://localhost:8080";
    private String frontendUrl = "http://localhost:5173";
    private Cors cors = new Cors();
    private Jwt jwt = new Jwt();
    private RateLimit rateLimit = new RateLimit();

    @Getter
    @Setter
    public static class Cors {
        private List<String> allowedOrigins = List.of("http://localhost:5173", "http://127.0.0.1:5173");
    }

    @Getter
    @Setter
    public static class Jwt {
        private String secret = "";
        private long expirationMs = 86400000L;
        private String cookieName = "linkflow_token";
        private boolean cookieSecure = false;
        private String cookieSameSite = "Lax";
    }

    @Getter
    @Setter
    public static class RateLimit {
        private boolean enabled = true;
        private int authRequestsPerMinute = 20;
        private int shortenRequestsPerMinute = 40;
    }
}
