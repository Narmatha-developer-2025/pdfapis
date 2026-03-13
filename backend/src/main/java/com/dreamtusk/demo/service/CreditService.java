package com.dreamtusk.demo.service;

import com.dreamtusk.demo.config.ServiceConfig;
import com.dreamtusk.demo.entity.CreditTransaction;
import com.dreamtusk.demo.entity.User;
import com.dreamtusk.demo.entity.UserCredit;
import com.dreamtusk.demo.enums.TransactionType;
import com.dreamtusk.demo.exception.InsufficientCreditsException;
import com.dreamtusk.demo.repository.CreditTransactionRepository;
import com.dreamtusk.demo.repository.UserCreditRepository;
import com.dreamtusk.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Slf4j
@RequiredArgsConstructor
public class CreditService {

    private final UserCreditRepository userCreditRepository;
    private final CreditTransactionRepository creditTransactionRepository;
    private final UserRepository userRepository;
    private final ServiceConfig serviceConfig;

    /**
     * Checks if the current user has enough credits for the service,
     * deducts them, and logs the transaction.
     * Throws InsufficientCreditsException if balance is too low.
     */
    @Transactional
    public void consumeCredits(String serviceName) {
        User user = getCurrentUser();
        int cost = serviceConfig.getCredits(serviceName);

        UserCredit userCredit = userCreditRepository.findByUser(user)
                .orElse(null);

        if (userCredit == null || !userCredit.hasEnoughCredits(cost)) {
            long currentBalance = userCredit != null ? userCredit.getBalance() : 0;
            throw new InsufficientCreditsException(
                    "Insufficient credits for " + serviceName +
                    ". Required: " + cost + ", Available: " + currentBalance +
                    ". Please purchase credits to continue.");
        }

        userCredit.deduct(cost);
        userCreditRepository.save(userCredit);

        // Log the transaction
        CreditTransaction transaction = CreditTransaction.builder()
                .user(user)
                .amount(-cost)
                .balanceAfter(userCredit.getBalance())
                .type(TransactionType.USAGE)
                .service(serviceName)
                .description("API usage: " + serviceName)
                .build();
        creditTransactionRepository.save(transaction);

        log.info("Credits consumed: user={} service={} cost={} remaining={}",
                user.getUsername(), serviceName, cost, userCredit.getBalance());
    }

    /**
     * Returns the current credit balance for the authenticated user.
     */
    public long getBalance() {
        User user = getCurrentUser();
        return userCreditRepository.findByUser(user)
                .map(UserCredit::getBalance)
                .orElse(0L);
    }

    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
    }
}
