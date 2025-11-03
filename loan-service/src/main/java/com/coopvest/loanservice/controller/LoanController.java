package com.coopvest.loanservice.controller;

import com.coopvest.loanservice.model.Loan;
import com.coopvest.loanservice.service.LoanCalculatorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/loans")
@RequiredArgsConstructor
public class LoanController {
    
    private final LoanCalculatorService calculatorService;
    
    @PostMapping("/calculate")
    public ResponseEntity<?> calculateLoan(
            @RequestBody Map<String, Object> request) {
        try {
            BigDecimal principal = new BigDecimal(request.get("amount").toString());
            BigDecimal annualInterestRate = new BigDecimal(request.get("interestRate").toString());
            int termMonths = Integer.parseInt(request.get("termMonths").toString());
            
            BigDecimal monthlyPayment = calculatorService.calculateMonthlyPayment(
                principal, annualInterestRate, termMonths
            );
            
            BigDecimal totalInterest = calculatorService.calculateTotalInterest(
                monthlyPayment, termMonths, principal
            );
            
            return ResponseEntity.ok(Map.of(
                "monthlyPayment", monthlyPayment,
                "totalInterest", totalInterest,
                "totalPayment", monthlyPayment.multiply(new BigDecimal(termMonths))
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", "Invalid calculation parameters"
            ));
        }
    }
    
    @PostMapping("/check-eligibility")
    public ResponseEntity<?> checkEligibility(
            @RequestBody Map<String, Object> request) {
        try {
            BigDecimal requestedAmount = new BigDecimal(request.get("requestedAmount").toString());
            BigDecimal monthlyIncome = new BigDecimal(request.get("monthlyIncome").toString());
            
            boolean isEligible = calculatorService.isEligibleForLoan(requestedAmount, monthlyIncome);
            
            return ResponseEntity.ok(Map.of(
                "eligible", isEligible
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", "Invalid eligibility check parameters"
            ));
        }
    }
}