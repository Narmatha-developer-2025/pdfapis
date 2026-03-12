package com.dreamtusk.demo.repository;

import com.dreamtusk.demo.entity.Token;
import com.dreamtusk.demo.enums.TokenType;
import com.dreamtusk.demo.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TokenRepository extends JpaRepository<Token, Long> {
    Optional<Token> findByTokenAndTokenType(String token, TokenType tokenType);
    Optional<Token> findByTokenAndTokenTypeAndIsRevokedFalse(String token, TokenType tokenType);
    void deleteByUserAndTokenType(User user, TokenType tokenType);
    void deleteByUser(User user);
}
