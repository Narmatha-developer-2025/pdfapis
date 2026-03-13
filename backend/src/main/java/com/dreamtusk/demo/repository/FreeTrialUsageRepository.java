package com.dreamtusk.demo.repository;

import com.dreamtusk.demo.entity.FreeTrialUsage;
import com.dreamtusk.demo.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;

@Repository
public interface FreeTrialUsageRepository extends JpaRepository<FreeTrialUsage, Long> {
    Optional<FreeTrialUsage> findByUserAndServiceAndUsageDate(User user, String service, LocalDate usageDate);
}
