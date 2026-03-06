package com.dreamtusk.demo.service;

import com.dreamtusk.demo.entity.ApiKey;
import com.dreamtusk.demo.exception.PdfProcessingException;
import com.dreamtusk.demo.repository.ApiKeyRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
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
    private static final SecureRandom secureRandom = new SecureRandom();
    private static final int API_KEY_LENGTH = 32;

    public ApiKey createApiKey(String name, String description, Long requestLimit, LocalDateTime expiresAt) {
        String apiKeyValue = generateApiKey();

        ApiKey apiKey = ApiKey.builder()
                .apiKey(apiKeyValue)
                .name(name)
                .description(description)
                .active(true)
                .requestLimit(requestLimit != null ? requestLimit : 1000L)
                .expiresAt(expiresAt)
                .build();

        ApiKey saved = apiKeyRepository.save(apiKey);
        log.info("Created new API key for: {}", name);
        return saved;
    }

    @Transactional
    public boolean validateAndIncrementUsage(String apiKey) {
        Optional<ApiKey> apiKeyOpt = apiKeyRepository.findByApiKey(apiKey);

        if (apiKeyOpt.isEmpty()) {
            return false;
        }

        ApiKey key = apiKeyOpt.get();
        if (!key.isValid()) {
            log.warn("Invalid or expired API key used: {}", apiKey.substring(0, 8) + "...");
            return false;
        }

        key.incrementRequestCount();
        apiKeyRepository.save(key);
        return true;
    }

    public List<ApiKey> getAllApiKeys() {
        return apiKeyRepository.findAll();
    }

    public Optional<ApiKey> getApiKeyById(Long id) {
        return apiKeyRepository.findById(id);
    }

    @Transactional
    public void revokeApiKey(Long id) {
        ApiKey apiKey = apiKeyRepository.findById(id)
                .orElseThrow(() -> new PdfProcessingException("API key not found"));
        apiKey.setActive(false);
        apiKeyRepository.save(apiKey);
        log.info("Revoked API key: {}", id);
    }

    @Transactional
    public void deleteApiKey(Long id) {
        apiKeyRepository.deleteById(id);
        log.info("Deleted API key: {}", id);
    }

    private String generateApiKey() {
        byte[] randomBytes = new byte[API_KEY_LENGTH];
        secureRandom.nextBytes(randomBytes);
        return "pk_" + Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
    }
}
