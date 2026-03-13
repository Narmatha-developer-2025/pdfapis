package com.dreamtusk.demo.service;

import com.dreamtusk.demo.config.ApiKeyAuthenticationFilter;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * Unified usage service that decides how to charge for a PDF operation:
 *
 * - API key requests (X-API-Key header) → deduct credits
 * - Website JWT requests (Bearer token) → consume free trial
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class UsageService {

    private final FreeTrialService freeTrialService;
    private final CreditService creditService;
    private final HttpServletRequest request;

    /**
     * Consumes usage for the given service.
     * Automatically determines if this is an API key request (credits)
     * or a website request (free trial).
     */
    public void consumeUsage(String serviceName) {
        String authType = (String) request.getAttribute(ApiKeyAuthenticationFilter.AUTH_TYPE_ATTRIBUTE);

        if (ApiKeyAuthenticationFilter.AUTH_TYPE_API_KEY.equals(authType)) {
            log.debug("API key request for service={}, charging credits", serviceName);
            creditService.consumeCredits(serviceName);
        } else {
            log.debug("Website request for service={}, using free trial", serviceName);
            freeTrialService.consumeFreeTrial(serviceName);
        }
    }
}
