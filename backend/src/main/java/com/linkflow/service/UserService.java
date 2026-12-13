package com.linkflow.service;

import com.linkflow.dto.request.UpdateProfileRequest;
import com.linkflow.dto.response.ProfileResponse;
import com.linkflow.entity.User;
import com.linkflow.exception.ResourceNotFoundException;
import com.linkflow.repository.ShortLinkRepository;
import com.linkflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final ShortLinkRepository shortLinkRepository;

    @Transactional(readOnly = true)
    public ProfileResponse getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return buildProfileResponse(user);
    }

    @Transactional
    public ProfileResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setName(request.getName().trim());
        User saved = userRepository.save(user);
        return buildProfileResponse(saved);
    }

    private ProfileResponse buildProfileResponse(User user) {
        long totalLinks = shortLinkRepository.countByUserId(user.getId());
        long totalClicks = shortLinkRepository.sumTotalClicksByUserId(user.getId());
        return ProfileResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .createdAt(user.getCreatedAt())
                .totalLinks(totalLinks)
                .totalClicks(totalClicks)
                .build();
    }
}
