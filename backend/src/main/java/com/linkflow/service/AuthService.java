package com.linkflow.service;

import com.linkflow.config.AppProperties;
import com.linkflow.dto.request.LoginRequest;
import com.linkflow.dto.request.RegisterRequest;
import com.linkflow.dto.response.AuthResponse;
import com.linkflow.dto.response.UserResponse;
import com.linkflow.entity.Role;
import com.linkflow.entity.User;
import com.linkflow.exception.DuplicateResourceException;
import com.linkflow.exception.ResourceNotFoundException;
import com.linkflow.repository.UserRepository;
import com.linkflow.security.JwtService;
import com.linkflow.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final AppProperties appProperties;

    @Transactional
    public AuthSessionResult register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateResourceException("An account with this email already exists");
        }

        User user = User.builder()
                .name(request.getName().trim())
                .email(normalizedEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.USER)
                .build();

        User saved = userRepository.save(user);
        UserPrincipal principal = new UserPrincipal(saved);
        String token = jwtService.generateToken(principal);

        return new AuthSessionResult(
                AuthResponse.builder()
                        .user(toUserResponse(saved))
                        .message("Account created successfully")
                        .expiresInMs(appProperties.getJwt().getExpirationMs())
                        .build(),
                buildAuthCookie(token)
        );
    }

    @Transactional(readOnly = true)
    public AuthSessionResult login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
        );

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        String token = jwtService.generateToken(principal);

        return new AuthSessionResult(
                AuthResponse.builder()
                        .user(toUserResponse(principal))
                        .message("Logged in successfully")
                        .expiresInMs(appProperties.getJwt().getExpirationMs())
                        .build(),
                buildAuthCookie(token)
        );
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return toUserResponse(user);
    }

    public ResponseCookie buildAuthCookie(String token) {
        return ResponseCookie.from(appProperties.getJwt().getCookieName(), token)
                .httpOnly(true)
                .secure(appProperties.getJwt().isCookieSecure())
                .sameSite(appProperties.getJwt().getCookieSameSite())
                .path("/")
                .maxAge(Duration.ofMillis(appProperties.getJwt().getExpirationMs()))
                .build();
    }

    public ResponseCookie buildLogoutCookie() {
        return ResponseCookie.from(appProperties.getJwt().getCookieName(), "")
                .httpOnly(true)
                .secure(appProperties.getJwt().isCookieSecure())
                .sameSite(appProperties.getJwt().getCookieSameSite())
                .path("/")
                .maxAge(Duration.ZERO)
                .build();
    }

    public UserResponse toUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .createdAt(user.getCreatedAt())
                .build();
    }

    private UserResponse toUserResponse(UserPrincipal principal) {
        return UserResponse.builder()
                .id(principal.getId())
                .name(principal.getName())
                .email(principal.getEmail())
                .role(principal.getRole())
                .createdAt(principal.getCreatedAt())
                .build();
    }

    public record AuthSessionResult(AuthResponse response, ResponseCookie cookie) {
    }
}
