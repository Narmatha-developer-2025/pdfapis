package com.dreamtusk.demo.repository;

import com.dreamtusk.demo.entity.ApiKey;
import com.dreamtusk.demo.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApiKeyRepository extends JpaRepository<ApiKey, Long> {
    Optional<ApiKey> findByApiKey(String apiKey);

    /** Eagerly fetches the user — used by ApiKeyAuthenticationFilter (runs outside transaction) */
    @Query("SELECT a FROM ApiKey a JOIN FETCH a.user WHERE a.apiKey = :apiKey")
    Optional<ApiKey> findByApiKeyWithUser(@Param("apiKey") String apiKey);

    boolean existsByApiKey(String apiKey);
    List<ApiKey> findByUser(User user);
}
