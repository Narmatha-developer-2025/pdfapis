package com.dreamtusk.demo.controller;

import com.dreamtusk.demo.dto.ApiKeyRequest;
import com.dreamtusk.demo.dto.ApiResponse;
import com.dreamtusk.demo.entity.ApiKey;
import com.dreamtusk.demo.service.ApiKeyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/keys")
@RequiredArgsConstructor
@Tag(name = "API Key Management", description = "APIs for managing API keys")
public class ApiKeyController {

    private final ApiKeyService apiKeyService;

    @PostMapping
    @Operation(summary = "Create a new API key")
    public ResponseEntity<ApiResponse<ApiKey>> createApiKey(@Valid @RequestBody ApiKeyRequest request) {
        ApiKey apiKey = apiKeyService.createApiKey(
                request.getName(),
                request.getDescription(),
                request.getRequestLimit(),
                request.getExpiresAt()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("API key created successfully", apiKey));
    }

    @GetMapping
    @Operation(summary = "Get all API keys")
    public ResponseEntity<ApiResponse<List<ApiKey>>> getAllApiKeys() {
        List<ApiKey> apiKeys = apiKeyService.getAllApiKeys();
        return ResponseEntity.ok(ApiResponse.success(apiKeys));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get API key by ID")
    public ResponseEntity<ApiResponse<ApiKey>> getApiKeyById(@PathVariable Long id) {
        return apiKeyService.getApiKeyById(id)
                .map(apiKey -> ResponseEntity.ok(ApiResponse.success(apiKey)))
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}/revoke")
    @Operation(summary = "Revoke an API key")
    public ResponseEntity<ApiResponse<Void>> revokeApiKey(@PathVariable Long id) {
        apiKeyService.revokeApiKey(id);
        return ResponseEntity.ok(ApiResponse.success("API key revoked successfully", null));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete an API key")
    public ResponseEntity<ApiResponse<Void>> deleteApiKey(@PathVariable Long id) {
        apiKeyService.deleteApiKey(id);
        return ResponseEntity.ok(ApiResponse.success("API key deleted successfully", null));
    }
}
