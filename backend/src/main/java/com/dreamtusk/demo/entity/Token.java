package com.dreamtusk.demo.entity;

import com.dreamtusk.demo.enums.TokenType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * Stores authentication and verification tokens for users.
 *
 * <p>Token types:
 * <ul>
 *   <li>EMAIL_VERIFICATION - Sent via email during signup, expires in 10 minutes</li>
 *   <li>REFRESH - JWT refresh token stored in DB, expires in 21 days. Used to issue new access tokens.</li>
 * </ul>
 *
 * <p>Tokens can be revoked (e.g. on logout or after email verification).
 * Old tokens are deleted when new ones are created for the same user and type.
 */
@Entity
@Table(name = "tokens")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Token {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** The token value (UUID for verification, JWT string for refresh) */
    @Column(unique = true, nullable = false)
    private String token;

    /** Whether this token has been invalidated (e.g. on logout or after use) */
    @Builder.Default
    @Column(name = "is_revoked", nullable = false)
    private Boolean isRevoked = false;

    /** Token purpose: EMAIL_VERIFICATION or REFRESH */
    @Enumerated(EnumType.STRING)
    @Column(name = "token_type", nullable = false)
    private TokenType tokenType;

    /** The user this token belongs to. Cascade delete when user is removed. */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    @CreationTimestamp
    private LocalDateTime createdAt;

    /** When this token becomes invalid. Checked during validation. */
    @Column(nullable = false)
    private LocalDateTime expiresAt;

}
