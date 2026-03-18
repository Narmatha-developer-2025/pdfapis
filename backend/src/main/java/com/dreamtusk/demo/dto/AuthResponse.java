package com.dreamtusk.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    private String token;
    private String refreshToken;
    private String username;
    private String email;
    private String profileImage;
    private String message;
    private String verificationLink;

    @Builder.Default
    private boolean needsVerification = false;

    @Builder.Default
    private boolean success = false;
}
