package com.dreamtusk.demo.entity;

import com.dreamtusk.demo.enums.AuthType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * Represents a registered user in the system.
 *
 * <p>Users can authenticate via email/password or social login (Google, GitHub, X).
 * Password is nullable to support social login users who don't set a password.
 *
 * <p>Related entities:
 * <ul>
 *   <li>{@link ApiKey} - User can have multiple API keys for accessing PDF services</li>
 *   <li>{@link UserCredit} - One-to-one credit balance for paid API usage</li>
 *   <li>{@link Token} - JWT refresh tokens and email verification tokens</li>
 *   <li>{@link Otp} - One-time passwords for password reset</li>
 *   <li>{@link FreeTrialUsage} - Daily free trial usage tracking per service</li>
 * </ul>
 */
@Entity
@Table(name = "users")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Unique display name used for login */
    @Column(unique = true, nullable = false)
    private String username;

    /** Unique email address used for verification and password reset */
    @Column(unique = true, nullable = false)
    private String email;

    /** BCrypt-encoded password. Null for social login users. */
    private String password;

    /** Profile image URL from social login providers */
    @Column(name = "profile_image")
    private String profileImage;

    /** Whether the user has verified their email address. Social login users are auto-verified. */
    @Builder.Default
    @Column(name = "has_verified", nullable = false)
    private Boolean hasVerified = false;

    /** Whether the account is active. Deactivated users cannot login. */
    @Builder.Default
    @Column(nullable = false)
    private Boolean active = true;

    /** Authentication method used: EMAIL_PASSWORD, GOOGLE, GITHUB, or X */
    @Enumerated(EnumType.STRING)
    @Column(name = "auth_type", nullable = false)
    private AuthType authType;

    @Column(nullable = false)
    @CreationTimestamp
    private LocalDateTime createdAt;
}
