package com.dreamtusk.demo.entity;

import com.dreamtusk.demo.enums.TransactionType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * Immutable audit log of every credit balance change for a user.
 *
 * <p>Transaction types:
 * <ul>
 *   <li>PURCHASE - User bought credits. Amount is positive.</li>
 *   <li>USAGE - Credits deducted for an API service call. Amount is negative.</li>
 *   <li>REFUND - Credits returned (e.g. failed processing). Amount is positive.</li>
 * </ul>
 *
 * <p>Each transaction records the balance after the change for easy reconciliation.
 * The {@code service} field identifies which PDF service was used (null for purchases/refunds).
 */
@Entity
@Table(name = "credit_transactions")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreditTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** The user whose credits were affected */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /** Credit amount changed: positive for PURCHASE/REFUND, negative for USAGE */
    @Column(nullable = false)
    private Integer amount;

    /** User's credit balance after this transaction */
    @Column(nullable = false)
    private Long balanceAfter;

    /** Transaction type: PURCHASE, USAGE, or REFUND */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TransactionType type;

    /** Service name for USAGE transactions (e.g. "pdf-lock", "image-ocr"). Null for purchases. */
    private String service;

    /** Optional human-readable description (e.g. "Bought 100 credits", "PDF lock on invoice.pdf") */
    private String description;

    @CreationTimestamp
    @Column(nullable = false)
    private LocalDateTime createdAt;
}
