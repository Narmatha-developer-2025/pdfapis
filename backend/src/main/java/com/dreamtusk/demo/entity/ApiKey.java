package com.dreamtusk.demo.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * API key used to authenticate requests to PDF service endpoints.
 *
 * <p>Each API key belongs to a user. Users can create multiple keys (e.g. for different apps).
 * API key requests consume credits from the user's {@link UserCredit} balance.
 * Free trial usage is NOT available through API keys.
 *
 * <p>Validation checks: active status and optional expiration date.
 * Passed via the {@code X-API-Key} header on PDF service requests.
 */
@Entity
@Table(name = "api_keys")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApiKey {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** The user who owns this API key */
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @JsonProperty("user_id")
    public Long getUserId() {
        return user != null ? user.getId() : null;
    }

    /** Unique API key string passed in X-API-Key header */
    @Column(unique = true, nullable = false)
    private String apiKey;

    /** User-defined name for identifying this key (e.g. "Production", "Testing") */
    @Column(nullable = false)
    private String name;

    /** Optional description for this key's purpose */
    @Column(name = "description")
    private String description;

    /** Whether this key is currently active. Inactive keys are rejected. */
    @Builder.Default
    @Column(nullable = false)
    private boolean active = true;

    @Column(nullable = false)
    @CreationTimestamp
    private LocalDateTime createdAt;

    /** Optional expiration date. Null means the key never expires. */
    private LocalDateTime expiresAt;

    /**
     * Checks if this API key is valid for use.
     * A key is valid if it is active and not expired.
     */
    public boolean isValid() {
        if (!active) {
            return false;
        }
        if (expiresAt != null && LocalDateTime.now().isAfter(expiresAt)) {
            return false;
        }
        return true;
    }
}
