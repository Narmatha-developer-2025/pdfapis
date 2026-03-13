package com.dreamtusk.demo.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import java.util.Map;

@Configuration
@ConfigurationProperties(prefix = "app")
@Data
public class ServiceConfig {

    private Map<String, ServicePricing> services;

    @Data
    public static class ServicePricing {
        private int credits;
        private int freeTrialLimit;
    }

    public int getCredits(String service) {
        ServicePricing pricing = services.get(service);
        if (pricing == null) {
            throw new IllegalArgumentException("Unknown service: " + service);
        }
        return pricing.getCredits();
    }

    public int getFreeTrialLimit(String service) {
        ServicePricing pricing = services.get(service);
        if (pricing == null) {
            throw new IllegalArgumentException("Unknown service: " + service);
        }
        return pricing.getFreeTrialLimit();
    }
}
