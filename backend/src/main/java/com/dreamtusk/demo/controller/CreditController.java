package com.dreamtusk.demo.controller;

import com.dreamtusk.demo.dto.ApiResponse;
import com.dreamtusk.demo.service.CreditService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/credits")
@RequiredArgsConstructor
@Tag(name = "Credits", description = "APIs for managing user credits")
public class CreditController {

    private final CreditService creditService;

    @GetMapping("/balance")
    @Operation(summary = "Get current credit balance")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getBalance() {
        return ResponseEntity.ok(ApiResponse.success(creditService.getBalanceDetails()));
    }

    @GetMapping("/transactions")
    @Operation(summary = "Get credit transaction history")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getTransactions() {
        return ResponseEntity.ok(ApiResponse.success(creditService.getTransactionHistory()));
    }

    @PostMapping("/purchase")
    @Operation(summary = "Purchase credits (payment gateway will be added later)")
    public ResponseEntity<ApiResponse<Map<String, Object>>> purchaseCredits(@RequestBody Map<String, String> request) {
        String plan = request.get("plan");
        Map<String, Object> result = creditService.purchaseCredits(plan);
        return ResponseEntity.ok(ApiResponse.success("Credits purchased successfully", result));
    }
}
