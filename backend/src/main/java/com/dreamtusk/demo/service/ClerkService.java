package com.dreamtusk.demo.service;

import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.jwk.source.JWKSource;
import com.nimbusds.jose.jwk.source.RemoteJWKSet;
import com.nimbusds.jose.proc.JWSVerificationKeySelector;
import com.nimbusds.jose.proc.SecurityContext;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.proc.ConfigurableJWTProcessor;
import com.nimbusds.jwt.proc.DefaultJWTProcessor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.net.URI;
import java.util.Map;

@Service
@Slf4j
public class ClerkService {

    @Value("${app.clerk.jwks-url}")
    private String jwksUrl;

    private ConfigurableJWTProcessor<SecurityContext> jwtProcessor;

    @PostConstruct
    public void init() throws Exception {
        JWKSource<SecurityContext> keySource = new RemoteJWKSet<>(new URI(jwksUrl).toURL());
        jwtProcessor = new DefaultJWTProcessor<>();
        jwtProcessor.setJWSKeySelector(new JWSVerificationKeySelector<>(JWSAlgorithm.RS256, keySource));
    }

    /**
     * Verify a Clerk JWT and extract claims.
     * Returns null if verification fails.
     */
    public Map<String, Object> verifyToken(String token) {
        try {
            JWTClaimsSet claims = jwtProcessor.process(token, null);
            return claims.getClaims();
        } catch (Exception e) {
            log.error("Clerk JWT verification failed: {}", e.getMessage());
            return null;
        }
    }
}
