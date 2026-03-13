package com.dreamtusk.demo.service;

import com.dreamtusk.demo.entity.ApiKey;
import com.dreamtusk.demo.entity.User;
import com.dreamtusk.demo.exception.PdfProcessingException;
import com.dreamtusk.demo.repository.ApiKeyRepository;
import com.dreamtusk.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.Optional;

@Service
@Slf4j
@RequiredArgsConstructor
public class ApiKeyService {

    private final ApiKeyRepository apiKeyRepository;
    private final UserRepository userRepository;
    private static final SecureRandom secureRandom = new SecureRandom();
    private static final int API_KEY_LENGTH = 32;

    public ApiKey createApiKey(String name, String description, LocalDateTime expiresAt) {
        User user = getCurrentUser();
        String apiKeyValue = generateApiKey();

        ApiKey apiKey = ApiKey.builder()
                .user(user)
                .apiKey(apiKeyValue)
                .name(name)
                .description(description)
                .active(true)
                .expiresAt(expiresAt)
                .build();

        ApiKey saved = apiKeyRepository.save(apiKey);
        log.info("Created new API key '{}' for user: {}", name, user.getUsername());
        return saved;
    }

    @Transactional
    public boolean validateApiKey(String apiKey) {
        Optional<ApiKey> apiKeyOpt = apiKeyRepository.findByApiKey(apiKey);

        if (apiKeyOpt.isEmpty()) {
            return false;
        }

        ApiKey key = apiKeyOpt.get();
        if (!key.isValid()) {
            log.warn("Invalid or expired API key used: {}", apiKey.substring(0, 8) + "...");
            return false;
        }

        return true;
    }

    public List<ApiKey> getAllApiKeys() {
        User user = getCurrentUser();
        return apiKeyRepository.findByUser(user);
    }

    public Optional<ApiKey> getApiKeyById(Long id) {
        User user = getCurrentUser();
        return apiKeyRepository.findById(id)
                .filter(key -> key.getUser().getId().equals(user.getId()));
    }

    @Transactional
    public void revokeApiKey(Long id) {
        User user = getCurrentUser();
        ApiKey apiKey = apiKeyRepository.findById(id)
                .filter(key -> key.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> new PdfProcessingException("API key not found"));
        apiKey.setActive(false);
        apiKeyRepository.save(apiKey);
        log.info("Revoked API key: {} for user: {}", id, user.getUsername());
    }

    @Transactional
    public void deleteApiKey(Long id) {
        User user = getCurrentUser();
        ApiKey apiKey = apiKeyRepository.findById(id)
                .filter(key -> key.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> new PdfProcessingException("API key not found"));
        apiKeyRepository.delete(apiKey);
        log.info("Deleted API key: {} for user: {}", id, user.getUsername());
    }

    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
    }

    private String generateApiKey() {
        byte[] randomBytes = new byte[API_KEY_LENGTH];
        secureRandom.nextBytes(randomBytes);
        return "pk_" + Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
    }
}
