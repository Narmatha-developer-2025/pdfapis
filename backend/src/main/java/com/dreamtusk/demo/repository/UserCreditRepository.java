package com.dreamtusk.demo.repository;

import com.dreamtusk.demo.entity.User;
import com.dreamtusk.demo.entity.UserCredit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserCreditRepository extends JpaRepository<UserCredit, Long> {
    Optional<UserCredit> findByUser(User user);
}
