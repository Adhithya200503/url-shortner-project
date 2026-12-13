package com.linkflow;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.linkflow.dto.request.CreateShortLinkRequest;
import com.linkflow.dto.request.LoginRequest;
import com.linkflow.dto.request.RegisterRequest;
import com.linkflow.dto.request.UpdateLinkStatusRequest;
import com.linkflow.dto.request.UpdateProfileRequest;
import com.linkflow.dto.request.UpdateShortLinkRequest;
import com.linkflow.entity.ShortLink;
import com.linkflow.repository.ShortLinkRepository;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class LinkFlowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ShortLinkRepository shortLinkRepository;

    @Test
    void fullEndToEndWorkflowWorksWithOwnershipAndExpiration() throws Exception {
        // 1. Register user A
        RegisterRequest registerA = new RegisterRequest("Alice Carter", "alice.test@linkflow.io", "StrongPass!123");
        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerA)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.email").value("alice.test@linkflow.io"))
                .andReturn();

        Cookie aliceCookie = regResult.getResponse().getCookie("linkflow_token");
        assertThat(aliceCookie).isNotNull();

        // Duplicate email rejected
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerA)))
                .andExpect(status().isConflict());

        // 2. Login as user A
        LoginRequest loginA = new LoginRequest("alice.test@linkflow.io", "StrongPass!123");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.name").value("Alice Carter"))
                .andReturn();

        aliceCookie = loginResult.getResponse().getCookie("linkflow_token");
        assertThat(aliceCookie).isNotNull();

        // 3. Unauthenticated request blocked
        mockMvc.perform(get("/api/urls"))
                .andExpect(status().isUnauthorized());

        // 4. Current user & profile
        mockMvc.perform(get("/api/auth/me").cookie(aliceCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("alice.test@linkflow.io"));

        // 5. Check alias availability
        mockMvc.perform(get("/api/urls/check-alias").param("alias", "spring-launch").cookie(aliceCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.available").value(true));

        // 6. Create short link with custom alias and future expiration
        CreateShortLinkRequest createReq = new CreateShortLinkRequest(
                "https://example.com/products/electronics/samsung-galaxy",
                "spring-launch",
                Instant.now().plus(7, ChronoUnit.DAYS)
        );

        MvcResult createResult = mockMvc.perform(post("/api/urls/shorten")
                        .with(csrf())
                        .cookie(aliceCookie)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.shortCode").value("spring-launch"))
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andReturn();

        JsonNode createdJson = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long linkId = createdJson.get("id").asLong();

        // 7. Public redirect records click and returns 302
        mockMvc.perform(get("/spring-launch")
                        .header("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0")
                        .header("Referer", "https://news.ycombinator.com/item?id=1"))
                .andExpect(status().isFound())
                .andExpect(header().string("Location", "https://example.com/products/electronics/samsung-galaxy"));

        // 8. Analytics reflects recorded click without exposing IP
        mockMvc.perform(get("/api/analytics/overview").cookie(aliceCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalLinks").value(1))
                .andExpect(jsonPath("$.totalClicks").value(1))
                .andExpect(jsonPath("$.recentClicks[0].browser").value("Chrome"))
                .andExpect(jsonPath("$.recentClicks[0].operatingSystem").value("Windows"))
                .andExpect(jsonPath("$.recentClicks[0].referrer").value("news.ycombinator.com"));

        mockMvc.perform(get("/api/analytics/spring-launch").cookie(aliceCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalClicks").value(1))
                .andExpect(jsonPath("$.browsers[0].label").value("Chrome"));

        // 9. Register User B and verify ownership isolation (403 Forbidden)
        RegisterRequest registerB = new RegisterRequest("Bob Smith", "bob.test@linkflow.io", "AnotherPass!123");
        MvcResult bobReg = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerB)))
                .andExpect(status().isCreated())
                .andReturn();
        Cookie bobCookie = bobReg.getResponse().getCookie("linkflow_token");
        assertThat(bobCookie).isNotNull();

        mockMvc.perform(get("/api/urls/" + linkId).cookie(bobCookie))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/analytics/spring-launch").cookie(bobCookie))
                .andExpect(status().isForbidden());
        mockMvc.perform(delete("/api/urls/" + linkId).with(csrf()).cookie(bobCookie))
                .andExpect(status().isForbidden());

        // 10. Deactivate link -> 410 Gone on redirect
        mockMvc.perform(patch("/api/urls/" + linkId + "/status")
                        .with(csrf())
                        .cookie(aliceCookie)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UpdateLinkStatusRequest(false))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("INACTIVE"));

        mockMvc.perform(get("/spring-launch"))
                .andExpect(status().isGone());

        // 11. Reactivate and update destination URL
        mockMvc.perform(patch("/api/urls/" + linkId + "/status")
                        .with(csrf())
                        .cookie(aliceCookie)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UpdateLinkStatusRequest(true))))
                .andExpect(status().isOk());

        mockMvc.perform(put("/api/urls/" + linkId)
                        .with(csrf())
                        .cookie(aliceCookie)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UpdateShortLinkRequest(
                                "https://example.com/updated-target",
                                "spring-launch",
                                Instant.now().plus(14, ChronoUnit.DAYS)
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.originalUrl").value("https://example.com/updated-target"));

        // 12. Simulate expiration in DB -> 410 Gone on redirect
        ShortLink entity = shortLinkRepository.findById(linkId).orElseThrow();
        entity.setExpiresAt(Instant.now().minus(5, ChronoUnit.MINUTES));
        shortLinkRepository.save(entity);

        mockMvc.perform(get("/spring-launch"))
                .andExpect(status().isGone());

        // 13. Nonexistent short code -> 404 Not Found
        mockMvc.perform(get("/does-not-exist-999"))
                .andExpect(status().isNotFound());

        // 14. Update user profile & verify
        mockMvc.perform(put("/api/users/profile")
                        .with(csrf())
                        .cookie(aliceCookie)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UpdateProfileRequest("Alice Updated"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Alice Updated"))
                .andExpect(jsonPath("$.totalLinks").value(1));

        // 15. Delete link
        mockMvc.perform(delete("/api/urls/" + linkId).with(csrf()).cookie(aliceCookie))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/urls/" + linkId).cookie(aliceCookie))
                .andExpect(status().isNotFound());
    }
}
