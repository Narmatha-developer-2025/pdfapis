package com.dreamtusk.demo.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApiKeyRequest {

    @NotBlank(message = "Name is required")
    private String name;

    private String description;

    @Builder.Default
    private Long requestLimit = 1000L;

    private LocalDateTime expiresAt;
}
