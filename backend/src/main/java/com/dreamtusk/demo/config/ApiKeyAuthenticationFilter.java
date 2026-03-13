package com.dreamtusk.demo.config;

import com.dreamtusk.demo.entity.ApiKey;
import com.dreamtusk.demo.repository.ApiKeyRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * Authenticates requests with X-API-Key header.
 * Runs BEFORE JwtAuthenticationFilter. If API key is present and valid,
 * sets authentication in SecurityContext and marks the request as API key auth.
 * If no API key header, passes through to JWT filter.
 */
@Component
@Slf4j
@RequiredArgsConstructor
public class ApiKeyAuthenticationFilter extends OncePerRequestFilter {

    public static final String AUTH_TYPE_ATTRIBUTE = "auth-type";
    public static final String AUTH_TYPE_API_KEY = "api-key";
    public static final String AUTH_TYPE_JWT = "jwt";
    public static final String API_KEY_HEADER = "X-API-Key";

    private final ApiKeyRepository apiKeyRepository;

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {

        String apiKeyValue = request.getHeader(API_KEY_HEADER);

        if (apiKeyValue != null && !apiKeyValue.isBlank()) {
            ApiKey apiKey = apiKeyRepository.findByApiKeyWithUser(apiKeyValue).orElse(null);

            if (apiKey != null && apiKey.isValid()) {
                String username = apiKey.getUser().getUsername();

                UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                        username,
                        null,
                        List.of(new SimpleGrantedAuthority("ROLE_USER"))
                );
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authToken);

                // Mark this request as API key auth so UsageService knows to charge credits
                request.setAttribute(AUTH_TYPE_ATTRIBUTE, AUTH_TYPE_API_KEY);

                log.debug("API key authenticated for user: {}", username);
            } else {
                log.warn("Invalid API key used: {}", apiKeyValue.length() > 8 ? apiKeyValue.substring(0, 8) + "..." : apiKeyValue);
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                response.setContentType("application/json");
                response.getWriter().write("{\"success\":false,\"message\":\"Invalid or expired API key\"}");
                return;
            }
        }

        filterChain.doFilter(request, response);
    }

    @Override
    protected boolean shouldNotFilter(@NonNull HttpServletRequest request) {
        String path = request.getServletPath();
        return path.startsWith("/api/auth/");
    }
}
