package com.dreamtusk.demo.service;

import com.dreamtusk.demo.dto.AuthResponse;
import com.dreamtusk.demo.dto.LoginRequest;
import com.dreamtusk.demo.dto.SignupRequest;
import com.dreamtusk.demo.entity.Otp;
import com.dreamtusk.demo.entity.Token;
import com.dreamtusk.demo.enums.AuthType;
import com.dreamtusk.demo.enums.TokenType;
import com.dreamtusk.demo.entity.User;
import com.dreamtusk.demo.repository.OtpRepository;
import com.dreamtusk.demo.repository.TokenRepository;
import com.dreamtusk.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dreamtusk.demo.util.DateTimeUtil;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final TokenRepository tokenRepository;
    private final OtpRepository otpRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;
    private final ClerkService clerkService;
    private final AuthenticationManager authenticationManager;

    private static final int VERIFICATION_EXPIRY_MINUTES = 10;
    private static final int OTP_EXPIRY_MINUTES = 10;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    @Value("${app.jwt.refresh-expiration-days}")
    private int refreshExpirationDays;

    @Value("${app.mail.verification-url}")
    private String verificationBaseUrl;

    @Transactional
    public AuthResponse signup(SignupRequest request) {
        var existingByUsername = userRepository.findByUsername(request.getUsername());
        if (existingByUsername.isPresent()) {
            User existing = existingByUsername.get();
            if (!existing.getHasVerified()) {
                return AuthResponse.builder()
                        .username(existing.getUsername())
                        .email(existing.getEmail())
                        .message("Account already exists but is not verified. Please verify your email.")
                        .needsVerification(true)
                        .build();
            }
            return AuthResponse.builder()
                    .message("Username is already taken")
                    .build();
        }

        var existingByEmail = userRepository.findByEmail(request.getEmail());
        if (existingByEmail.isPresent()) {
            User existing = existingByEmail.get();
            if (!existing.getHasVerified()) {
                return AuthResponse.builder()
                        .username(existing.getUsername())
                        .email(existing.getEmail())
                        .message("Account already exists but is not verified. Please verify your email.")
                        .needsVerification(true)
                        .build();
            }
            return AuthResponse.builder()
                    .message("Email is already registered")
                    .build();
        }

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .hasVerified(false)
                .authType(AuthType.EMAIL_PASSWORD)
                .build();

        userRepository.save(user);
        log.info("New user registered: {}", user.getUsername());

        String tokenValue = createAndSendVerificationToken(user);
        String verificationLink = verificationBaseUrl + "?token=" + tokenValue;

        return AuthResponse.builder()
                .username(user.getUsername())
                .email(user.getEmail())
                .message("Registration successful. Please use the verification link to verify your account. Link expires in 10 minutes.")
                .needsVerification(true)
                .verificationLink(verificationLink)
                .build();
    }

    @Transactional
    public AuthResponse resendVerification(String email) {
        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            return AuthResponse.builder()
                    .message("No account found with this email.")
                    .build();
        }

        if (user.getHasVerified()) {
            return AuthResponse.builder()
                    .message("Account is already verified. You can login.")
                    .build();
        }

        // Revoke existing verification tokens
        tokenRepository.deleteByUserAndTokenType(user, TokenType.EMAIL_VERIFICATION);
        String tokenValue = createAndSendVerificationToken(user);
        String verificationLink = verificationBaseUrl + "?token=" + tokenValue;

        return AuthResponse.builder()
                .username(user.getUsername())
                .email(user.getEmail())
                .message("Verification link generated! Link expires in 10 minutes.")
                .verificationLink(verificationLink)
                .build();
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        // First check if user exists and is verified
        User user = userRepository.findByUsername(request.getUsername()).orElse(null);
        if (user == null) {
            return AuthResponse.builder()
                    .message("Invalid username or password")
                    .build();
        }

        if (!user.getHasVerified()) {
            return AuthResponse.builder()
                    .email(user.getEmail())
                    .message("Account is not verified. Please check your email for the verification link.")
                    .needsVerification(true)
                    .build();
        }

        if (!user.getActive()) {
            return AuthResponse.builder()
                    .message("Account is deactivated. Please contact support.")
                    .build();
        }

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getUsername(),
                            request.getPassword()
                    )
            );
        } catch (BadCredentialsException e) {
            return AuthResponse.builder()
                    .message("Invalid username or password")
                    .build();
        }

        String accessToken = jwtService.generateAccessToken(user);

        // Delete old refresh tokens and create a new one
        tokenRepository.deleteByUserAndTokenType(user, TokenType.REFRESH);
        String refreshTokenValue = jwtService.generateRefreshToken(user);
        Token refreshToken = Token.builder()
                .token(refreshTokenValue)
                .tokenType(TokenType.REFRESH)
                .user(user)
                .expiresAt(LocalDateTime.now().plusDays(refreshExpirationDays))
                .build();
        tokenRepository.save(refreshToken);

        log.info("User logged in: {}", user.getUsername());

        return AuthResponse.builder()
                .token(accessToken)
                .refreshToken(refreshTokenValue)
                .username(user.getUsername())
                .email(user.getEmail())
                .profileImage(user.getProfileImage())
                .message("Login successful")
                .build();
    }

    @Transactional
    public AuthResponse refreshAccessToken(String refreshTokenValue) {
        try {
            if (!jwtService.isRefreshToken(refreshTokenValue)) {
                return AuthResponse.builder()
                        .message("Invalid refresh token")
                        .build();
            }
        } catch (Exception e) {
            return AuthResponse.builder()
                    .message("Invalid refresh token")
                    .build();
        }

        Token refreshToken = tokenRepository.findByTokenAndTokenTypeAndIsRevokedFalse(
                refreshTokenValue, TokenType.REFRESH).orElse(null);

        if (refreshToken == null) {
            return AuthResponse.builder()
                    .message("Refresh token has been revoked")
                    .build();
        }

        if (DateTimeUtil.isExpired(refreshToken.getExpiresAt())) {
            tokenRepository.delete(refreshToken);
            return AuthResponse.builder()
                    .message("Refresh token has expired. Please login again.")
                    .build();
        }

        User user = refreshToken.getUser();
        String newAccessToken = jwtService.generateAccessToken(user);

        log.info("Access token refreshed for user: {}", user.getUsername());

        return AuthResponse.builder()
                .token(newAccessToken)
                .refreshToken(refreshTokenValue)
                .username(user.getUsername())
                .email(user.getEmail())
                .profileImage(user.getProfileImage())
                .message("Token refreshed successfully")
                .build();
    }

    @Transactional
    public void logout(String refreshTokenValue) {
        tokenRepository.findByTokenAndTokenType(refreshTokenValue, TokenType.REFRESH)
                .ifPresent(token -> {
                    token.setIsRevoked(true);
                    tokenRepository.save(token);
                });
    }

    @Transactional
    public AuthResponse verifyEmail(String tokenValue) {
        Token verificationToken = tokenRepository.findByTokenAndTokenTypeAndIsRevokedFalse(
                tokenValue, TokenType.EMAIL_VERIFICATION).orElse(null);

        if (verificationToken == null) {
            return AuthResponse.builder()
                    .message("Invalid or already used verification token.")
                    .build();
        }

        if (DateTimeUtil.isExpired(verificationToken.getExpiresAt())) {
            return AuthResponse.builder()
                    .message("Verification link has expired. Please request a new one.")
                    .build();
        }

        // Verify user
        User user = verificationToken.getUser();
        user.setHasVerified(true);
        userRepository.save(user);

        // Revoke the verification token
        verificationToken.setIsRevoked(true);
        tokenRepository.save(verificationToken);

        // Generate access + refresh tokens (auto-login after verification)
        String accessToken = jwtService.generateAccessToken(user);
        tokenRepository.deleteByUserAndTokenType(user, TokenType.REFRESH);
        String refreshTokenValue = jwtService.generateRefreshToken(user);
        Token refreshToken = Token.builder()
                .token(refreshTokenValue)
                .tokenType(TokenType.REFRESH)
                .user(user)
                .expiresAt(LocalDateTime.now().plusDays(refreshExpirationDays))
                .build();
        tokenRepository.save(refreshToken);

        log.info("Email verified for user: {}", user.getUsername());

        return AuthResponse.builder()
                .token(accessToken)
                .refreshToken(refreshTokenValue)
                .username(user.getUsername())
                .email(user.getEmail())
                .profileImage(user.getProfileImage())
                .message("Email verified successfully!")
                .build();
    }

    @Transactional
    public AuthResponse forgotPassword(String email) {
        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            return AuthResponse.builder()
                    .message("User not found")
                    .build();
        }

        // Delete old OTPs for this user
        otpRepository.deleteByUser(user);

        String otpCode = String.format("%06d", SECURE_RANDOM.nextInt(1000000));

        Otp otp = Otp.builder()
                .otp(otpCode)
                .user(user)
                .expiresAt(LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES))
                .build();
        otpRepository.save(otp);

        emailService.sendOtpEmail(user.getUsername(), user.getEmail(), otpCode, OTP_EXPIRY_MINUTES);

        log.info("OTP sent to: {}", email);

        return AuthResponse.builder()
                .email(user.getEmail())
                .message("OTP sent to your email. It expires in " + OTP_EXPIRY_MINUTES + " minutes.")
                .build();
    }

    @Transactional
    public AuthResponse resetPassword(String email, String otpCode, String newPassword) {
        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            return AuthResponse.builder()
                    .message("User not found")
                    .build();
        }

        Otp otp = otpRepository.findByUserAndOtpAndIsUsedFalse(user, otpCode).orElse(null);

        if (otp == null) {
            return AuthResponse.builder()
                    .message("Invalid OTP")
                    .build();
        }

        if (DateTimeUtil.isExpired(otp.getExpiresAt())) {
            return AuthResponse.builder()
                    .message("OTP has expired. Please request a new one.")
                    .build();
        }

        otp.setIsUsed(true);
        otpRepository.save(otp);

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        log.info("Password reset for user: {}", user.getUsername());

        return AuthResponse.builder()
                .success(true)
                .message("Password reset successfully. You can now login with your new password.")
                .build();
    }

    @Transactional
    public AuthResponse socialLogin(String clerkToken, String email, String clerkUsername, String profileImage, String provider) {
        // Verify the Clerk JWT to ensure the request is authentic
        Map<String, Object> claims = clerkService.verifyToken(clerkToken);
        if (claims == null) {
            return AuthResponse.builder()
                    .message("Invalid social login token")
                    .build();
        }

        // Determine auth type from provider sent by frontend
        AuthType authType = resolveAuthType(provider);

        // Find or create user
        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            // Create new user from social login
            String username = clerkUsername != null ? clerkUsername : email.split("@")[0];

            // Ensure unique username
            if (userRepository.existsByUsername(username)) {
                username = username + "_" + System.currentTimeMillis() % 10000;
            }

            user = User.builder()
                    .username(username)
                    .email(email)
                    .hasVerified(true)
                    .active(true)
                    .authType(authType)
                    .profileImage(profileImage)
                    .build();

            userRepository.save(user);
            log.info("New social login user created: {} via {}", user.getUsername(), authType);
        } else {
            // Existing user — update auth type if they're using a different provider now
            boolean updated = false;
            if (user.getAuthType() != authType) {
                user.setAuthType(authType);
                updated = true;
            }
            if (profileImage != null && user.getProfileImage() == null) {
                user.setProfileImage(profileImage);
                updated = true;
            }
            if (updated) {
                userRepository.save(user);
            }
        }

        if (!user.getActive()) {
            return AuthResponse.builder()
                    .message("Account is deactivated. Please contact support.")
                    .build();
        }

        // Generate app tokens
        String accessToken = jwtService.generateAccessToken(user);

        tokenRepository.deleteByUserAndTokenType(user, TokenType.REFRESH);
        String refreshTokenValue = jwtService.generateRefreshToken(user);
        Token refreshToken = Token.builder()
                .token(refreshTokenValue)
                .tokenType(TokenType.REFRESH)
                .user(user)
                .expiresAt(LocalDateTime.now().plusDays(refreshExpirationDays))
                .build();
        tokenRepository.save(refreshToken);

        log.info("Social login successful for user: {}", user.getUsername());

        return AuthResponse.builder()
                .token(accessToken)
                .refreshToken(refreshTokenValue)
                .username(user.getUsername())
                .email(user.getEmail())
                .profileImage(user.getProfileImage())
                .message("Login successful")
                .build();
    }

    private AuthType resolveAuthType(String provider) {
        if (provider == null) return AuthType.GOOGLE;
        return switch (provider.toLowerCase()) {
            case "oauth_github" -> AuthType.GITHUB;
            case "oauth_x", "oauth_twitter" -> AuthType.X;
            default -> AuthType.GOOGLE;
        };
    }

    private String createAndSendVerificationToken(User user) {
        String tokenValue = UUID.randomUUID().toString();

        Token verificationToken = Token.builder()
                .token(tokenValue)
                .tokenType(TokenType.EMAIL_VERIFICATION)
                .user(user)
                .expiresAt(LocalDateTime.now().plusMinutes(VERIFICATION_EXPIRY_MINUTES))
                .build();

        tokenRepository.save(verificationToken);

        // Email sending disabled - verification link returned in response instead
        // emailService.sendVerificationEmail(user.getUsername(), user.getEmail(), tokenValue);

        return tokenValue;
    }
}
