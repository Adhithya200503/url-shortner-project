package com.linkflow.util;

import com.linkflow.exception.BadRequestException;
import org.junit.jupiter.api.Test;

import java.net.URI;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class UrlValidatorTest {

    @Test
    void acceptsValidHttpsAndHttpUrls() {
        assertThat(UrlValidator.validateAndNormalize("  https://example.com/products/phone?id=1  "))
                .isEqualTo("https://example.com/products/phone?id=1");
        assertThat(UrlValidator.validateAndNormalize("http://example.org"))
                .isEqualTo("http://example.org");
    }

    @Test
    void rejectsDangerousOrUnsupportedSchemes() {
        assertThatThrownBy(() -> UrlValidator.validateAndNormalize("javascript:alert(1)"))
                .isInstanceOf(BadRequestException.class);
        assertThatThrownBy(() -> UrlValidator.validateAndNormalize("file:///etc/passwd"))
                .isInstanceOf(BadRequestException.class);
        assertThatThrownBy(() -> UrlValidator.validateAndNormalize("ftp://example.com/file"))
                .isInstanceOf(BadRequestException.class);
        assertThatThrownBy(() -> UrlValidator.validateAndNormalize("https://user:pass@example.com"))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void blocksLoopbackForFutureServerFetch() {
        assertThat(UrlValidator.isSafeForServerFetch(URI.create("http://127.0.0.1:8080/admin"))).isFalse();
        assertThat(UrlValidator.isSafeForServerFetch(URI.create("http://localhost:8080"))).isFalse();
    }
}
