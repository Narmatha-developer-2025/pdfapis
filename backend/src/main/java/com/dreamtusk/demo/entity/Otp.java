package com.dreamtusk.demo.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * One-Time Password (OTP) used for password reset flow.
 *
 * <p>Flow: User requests forgot-password -> 6-digit OTP sent to email -> user submits OTP
 * with new password -> OTP marked as used -> password updated.
 *
 * <p>OTPs expire after 10 minutes. Old OTPs are deleted when a new one is generated.
 */
@Entity
@Table(name = "otps")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Otp {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** 6-digit OTP code sent to the user's email */
    @Column(nullable = false, length = 10)
    private String otp;

    /** Whether this OTP has already been consumed for a password reset */
    @Builder.Default
    @Column(name = "is_used", nullable = false)
    private Boolean isUsed = false;

    /** The user who requested the password reset */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    @CreationTimestamp
    private LocalDateTime createdAt;

    /** OTP expiration time (10 minutes from creation) */
    @Column(nullable = false)
    private LocalDateTime expiresAt;
}
