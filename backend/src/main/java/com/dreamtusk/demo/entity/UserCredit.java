package com.dreamtusk.demo.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/**
 * Tracks the credit balance for a user. One-to-one relationship with {@link User}.
 *
 * <p>Credits are the currency for paid API usage. Each PDF service has a credit cost
 * defined in application.yaml ({@code app.services.<service>.credits}).
 *
 * <p>Credits are:
 * <ul>
 *   <li>Added via {@link #addCredits(long)} when the user purchases credits</li>
 *   <li>Deducted via {@link #deduct(int)} when the user calls a PDF service through API key</li>
 * </ul>
 *
 * <p>A {@link UserCredit} record is created when the user first purchases credits.
 * All credit changes are logged in {@link CreditTransaction} for audit.
 */
@Entity
@Table(name = "user_credits")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserCredit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** The user this credit balance belongs to (one-to-one) */
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    /** Current available credit balance */
    @Builder.Default
    @Column(nullable = false)
    private Long balance = 0L;

    /** Lifetime total credits purchased */
    @Builder.Default
    @Column(nullable = false)
    private Long totalPurchased = 0L;

    /** Lifetime total credits consumed by API usage */
    @Builder.Default
    @Column(nullable = false)
    private Long totalUsed = 0L;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    @CreationTimestamp
    @Column(nullable = false)
    private LocalDateTime createdAt;

    /** Returns true if the user has enough credits for the given service cost */
    public boolean hasEnoughCredits(int required) {
        return balance >= required;
    }

    /** Deducts credits after a paid API service call */
    public void deduct(int amount) {
        this.balance -= amount;
        this.totalUsed += amount;
    }

    /** Adds credits after a purchase or refund */
    public void addCredits(long amount) {
        this.balance += amount;
        this.totalPurchased += amount;
    }
}
