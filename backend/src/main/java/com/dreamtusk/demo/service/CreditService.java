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

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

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

    /**
     * Returns detailed balance info (balance, totalPurchased, totalUsed).
     */
    public Map<String, Object> getBalanceDetails() {
        User user = getCurrentUser();
        UserCredit credit = userCreditRepository.findByUser(user).orElse(null);
        Map<String, Object> details = new HashMap<>();
        details.put("balance", credit != null ? credit.getBalance() : 0L);
        details.put("totalPurchased", credit != null ? credit.getTotalPurchased() : 0L);
        details.put("totalUsed", credit != null ? credit.getTotalUsed() : 0L);
        return details;
    }

    /**
     * Returns transaction history for the authenticated user.
     */
    public List<Map<String, Object>> getTransactionHistory() {
        User user = getCurrentUser();
        return creditTransactionRepository.findByUserOrderByCreatedAtDesc(user)
                .stream()
                .map(tx -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", tx.getId());
                    map.put("amount", tx.getAmount());
                    map.put("balanceAfter", tx.getBalanceAfter());
                    map.put("transactionType", tx.getType().name());
                    map.put("serviceName", tx.getService());
                    map.put("description", tx.getDescription());
                    map.put("createdAt", tx.getCreatedAt());
                    return map;
                })
                .collect(Collectors.toList());
    }

    /**
     * Purchase credits for a given plan.
     * Payment gateway (Stripe) will be integrated later.
     * For now, credits are added directly.
     */
    @Transactional
    public Map<String, Object> purchaseCredits(String plan) {
        int credits;
        String planName;
        double price;

        switch (plan.toLowerCase()) {
            case "starter":
                credits = 200;
                planName = "Starter";
                price = 9.0;
                break;
            case "pro":
                credits = 1500;
                planName = "Pro";
                price = 20.0;
                break;
            case "promax":
                credits = 5000;
                planName = "Pro Max";
                price = 90.0;
                break;
            default:
                throw new IllegalArgumentException("Invalid plan: " + plan);
        }

        User user = getCurrentUser();
        UserCredit userCredit = userCreditRepository.findByUser(user)
                .orElse(UserCredit.builder().user(user).balance(0L).totalPurchased(0L).totalUsed(0L).build());

        userCredit.addCredits(credits);
        userCreditRepository.save(userCredit);

        CreditTransaction transaction = CreditTransaction.builder()
                .user(user)
                .amount(credits)
                .balanceAfter(userCredit.getBalance())
                .type(TransactionType.PURCHASE)
                .description("Purchased " + planName + " plan (" + credits + " credits)")
                .build();
        creditTransactionRepository.save(transaction);

        log.info("Credits purchased: user={} plan={} credits={} newBalance={}",
                user.getUsername(), planName, credits, userCredit.getBalance());

        Map<String, Object> result = new HashMap<>();
        result.put("plan", planName);
        result.put("creditsAdded", credits);
        result.put("newBalance", userCredit.getBalance());
        result.put("price", price);
        return result;
    }

    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
    }
}
