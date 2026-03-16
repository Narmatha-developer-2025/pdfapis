package com.dreamtusk.demo.controller;

import com.dreamtusk.demo.dto.AuthResponse;
import com.dreamtusk.demo.dto.LoginRequest;
import com.dreamtusk.demo.dto.SignupRequest;
import com.dreamtusk.demo.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/signup")
    public ResponseEntity<AuthResponse> signup(@Valid @RequestBody SignupRequest request) {
        AuthResponse response = authService.signup(request);
        if (response.getToken() == null && response.getUsername() == null && !response.isNeedsVerification()) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        if (response.getToken() == null && !response.isNeedsVerification()) {
            return ResponseEntity.badRequest().body(response);
        }
        if (response.isNeedsVerification()) {
            return ResponseEntity.status(403).body(response);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refreshToken(@RequestBody Map<String, String> request) {
        String refreshToken = request.get("refresh_token");
        if (refreshToken == null || refreshToken.isBlank()) {
            return ResponseEntity.badRequest().body(
                    AuthResponse.builder().message("Refresh token is required").build()
            );
        }
        AuthResponse response = authService.refreshAccessToken(refreshToken);
        if (response.getToken() == null) {
            return ResponseEntity.status(401).body(response);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/social")
    public ResponseEntity<AuthResponse> socialLogin(@RequestBody Map<String, String> request) {
        String clerkToken = request.get("clerk_token");
        String email = request.get("email");
        if (clerkToken == null || clerkToken.isBlank()) {
            return ResponseEntity.badRequest().body(
                    AuthResponse.builder().message("Clerk token is required").build()
            );
        }
        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body(
                    AuthResponse.builder().message("Email is required").build()
            );
        }
        String username = request.get("username");
        String imageUrl = request.get("image_url");
        String provider = request.get("provider");
        AuthResponse response = authService.socialLogin(clerkToken, email, username, imageUrl, provider);
        if (response.getToken() == null) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<AuthResponse> logout(@RequestBody Map<String, String> request) {
        String refreshToken = request.get("refresh_token");
        if (refreshToken != null) {
            authService.logout(refreshToken);
        }
        return ResponseEntity.ok(
                AuthResponse.builder().message("Logged out successfully").build()
        );
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<AuthResponse> resendVerification(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body(
                    AuthResponse.builder().message("Email is required").build()
            );
        }
        AuthResponse response = authService.resendVerification(email);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<AuthResponse> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body(
                    AuthResponse.builder().message("Email is required").build()
            );
        }
        AuthResponse response = authService.forgotPassword(email);
        if (response.getEmail() == null) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/reset-password")
    public ResponseEntity<AuthResponse> resetPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String otp = request.get("otp");
        String newPassword = request.get("new_password");

        if (email == null || otp == null || newPassword == null) {
            return ResponseEntity.badRequest().body(
                    AuthResponse.builder().message("Email, OTP, and new password are required").build()
            );
        }
        AuthResponse response = authService.resetPassword(email, otp, newPassword);
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        }
        return ResponseEntity.badRequest().body(response);
    }

    @PostMapping("/verify")
    public ResponseEntity<AuthResponse> verifyEmail(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        if (token == null || token.isBlank()) {
            return ResponseEntity.badRequest().body(
                    AuthResponse.builder().message("Token is required").build()
            );
        }
        AuthResponse response = authService.verifyEmail(token);
        if (response.getUsername() != null) {
            return ResponseEntity.ok(response);
        }
        return ResponseEntity.badRequest().body(response);
    }
}
