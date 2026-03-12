package com.dreamtusk.demo.repository;

import com.dreamtusk.demo.entity.Otp;
import com.dreamtusk.demo.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface OtpRepository extends JpaRepository<Otp, Long> {
    Optional<Otp> findByUserAndOtpAndIsUsedFalse(User user, String otp);
    void deleteByUser(User user);
}
