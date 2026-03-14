package com.dreamtusk.demo.service;

import com.dreamtusk.demo.config.ServiceConfig;
import com.dreamtusk.demo.entity.FreeTrialUsage;
import com.dreamtusk.demo.entity.User;
import com.dreamtusk.demo.exception.FreeTrialExhaustedException;
import com.dreamtusk.demo.repository.FreeTrialUsageRepository;
import com.dreamtusk.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@Slf4j
@RequiredArgsConstructor
public class FreeTrialService {

    private final FreeTrialUsageRepository freeTrialUsageRepository;
    private final UserRepository userRepository;
    private final ServiceConfig serviceConfig;

    /**
     * Checks and consumes one free trial usage for the current authenticated user.
     * Throws FreeTrialExhaustedException if the daily limit is reached.
     */
    @Transactional
    public void consumeFreeTrial(String serviceName) {
        User user = getCurrentUser();

        // Skip trial limit for admin/dev user
        if (user.getId() == 1) return;

        int limit = serviceConfig.getFreeTrialLimit(serviceName);
        LocalDate today = LocalDate.now();

        FreeTrialUsage usage = freeTrialUsageRepository
                .findByUserAndServiceAndUsageDate(user, serviceName, today)
                .orElse(null);

        if (usage == null) {
            usage = FreeTrialUsage.builder()
                    .user(user)
                    .service(serviceName)
                    .usageDate(today)
                    .uploadCount(0)
                    .build();
        }

        if (usage.getUploadCount() >= limit) {
            throw new FreeTrialExhaustedException(
                    "Free trial limit reached for " + serviceName +
                    ". Daily limit: " + limit + ". Buy credits to continue.");
        }

        usage.incrementCount();
        freeTrialUsageRepository.save(usage);
        log.info("Free trial consumed for user={} service={} count={}/{}",
                user.getUsername(), serviceName, usage.getUploadCount(), limit);
    }

    /**
     * Returns remaining free trial count for a service today.
     */
    public int getRemainingTrials(String serviceName) {
        User user = getCurrentUser();
        int limit = serviceConfig.getFreeTrialLimit(serviceName);
        LocalDate today = LocalDate.now();

        int used = freeTrialUsageRepository
                .findByUserAndServiceAndUsageDate(user, serviceName, today)
                .map(FreeTrialUsage::getUploadCount)
                .orElse(0);

        return Math.max(0, limit - used);
    }

    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
    }
}
