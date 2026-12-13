package com.linkflow.service;

import com.linkflow.config.AppProperties;
import com.linkflow.dto.request.CreateShortLinkRequest;
import com.linkflow.dto.response.ShortLinkResponse;
import com.linkflow.entity.Role;
import com.linkflow.entity.ShortLink;
import com.linkflow.entity.User;
import com.linkflow.exception.BadRequestException;
import com.linkflow.exception.DuplicateResourceException;
import com.linkflow.exception.ForbiddenException;
import com.linkflow.repository.ShortLinkRepository;
import com.linkflow.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ShortLinkServiceTest {

    @Mock
    private ShortLinkRepository shortLinkRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private AppProperties appProperties;

    @InjectMocks
    private ShortLinkService shortLinkService;

    private User owner;

    @BeforeEach
    void setUp() {
        owner = User.builder()
                .id(1L)
                .name("Alice")
                .email("alice@example.com")
                .password("hashed")
                .role(Role.USER)
                .createdAt(Instant.now())
                .build();

        lenient().when(appProperties.getBaseUrl()).thenReturn("http://localhost:8080");
    }

    @Test
    void createsRandomShortCodeWhenNoCustomAliasProvided() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(owner));
        when(shortLinkRepository.existsByShortCode(anyString())).thenReturn(false);
        when(shortLinkRepository.saveAndFlush(any(ShortLink.class))).thenAnswer(inv -> {
            ShortLink link = inv.getArgument(0);
            link.setId(10L);
            link.setCreatedAt(Instant.now());
            return link;
        });

        CreateShortLinkRequest req = new CreateShortLinkRequest("https://example.com/docs", null, null);
        ShortLinkResponse response = shortLinkService.createShortLink(1L, req);

        assertThat(response.getId()).isEqualTo(10L);
        assertThat(response.getShortCode()).hasSize(7);
        assertThat(response.getCustomAlias()).isNull();
        assertThat(response.getShortUrl()).isEqualTo("http://localhost:8080/" + response.getShortCode());
        assertThat(response.getStatus()).isEqualTo("ACTIVE");
    }

    @Test
    void rejectsDuplicateCustomAlias() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(owner));
        when(shortLinkRepository.existsByShortCode("launch")).thenReturn(true);

        CreateShortLinkRequest req = new CreateShortLinkRequest("https://example.com/launch", "launch", null);

        assertThatThrownBy(() -> shortLinkService.createShortLink(1L, req))
                .isInstanceOf(DuplicateResourceException.class);
    }

    @Test
    void rejectsPastExpirationDate() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(owner));

        CreateShortLinkRequest req = new CreateShortLinkRequest(
                "https://example.com/promo",
                null,
                Instant.now().minus(1, ChronoUnit.HOURS)
        );

        assertThatThrownBy(() -> shortLinkService.createShortLink(1L, req))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("future");
    }

    @Test
    void deniesAccessToAnotherUsersLink() {
        User otherUser = User.builder().id(2L).email("bob@example.com").build();
        ShortLink link = ShortLink.builder()
                .id(55L)
                .user(otherUser)
                .shortCode("secret1")
                .originalUrl("https://example.com/private")
                .build();
        when(shortLinkRepository.findById(55L)).thenReturn(Optional.of(link));

        assertThatThrownBy(() -> shortLinkService.getLinkById(1L, 55L))
                .isInstanceOf(ForbiddenException.class);
    }
}
