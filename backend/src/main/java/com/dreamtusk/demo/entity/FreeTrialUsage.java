package com.dreamtusk.demo.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Tracks daily free trial usage per user per service on the website.
 *
 * <p>Each row represents one user's usage of one service on one day.
 * The daily limit per service is configured in application.yaml
 * ({@code app.services.<service>.free-trial-limit}).
 *
 * <p>Free trial is only available on the website (JWT auth).
 * API key requests always require credits and do NOT get free trial usage.
 *
 * <p>Unique constraint on (user_id, service, usage_date) ensures one row per combination.
 * A new row is created on the user's first request of the day for that service.
 */
@Entity
@Table(name = "free_trial_usage", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"user_id", "service", "usage_date"})
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FreeTrialUsage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** The user who used the free trial */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /** Service name matching application.yaml key (e.g. "pdf-lock", "image-ocr") */
    @Column(nullable = false)
    private String service;

    /** The date this usage record is for. Resets daily. */
    @Column(nullable = false)
    private LocalDate usageDate;

    /** Number of uploads/operations used today for this service */
    @Builder.Default
    @Column(nullable = false)
    private Integer uploadCount = 0;

    @CreationTimestamp
    @Column(nullable = false)
    private LocalDateTime createdAt;

    /** Increments the daily usage count by 1 */
    public void incrementCount() {
        this.uploadCount++;
    }
}
