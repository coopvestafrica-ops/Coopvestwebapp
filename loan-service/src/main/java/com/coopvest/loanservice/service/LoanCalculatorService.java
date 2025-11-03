package com.coopvest.loanservice.service;

import com.coopvest.loanservice.model.Loan;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class LoanCalculatorService {
    
    private static final BigDecimal MONTHS_IN_YEAR = new BigDecimal("12");
    
    public BigDecimal calculateMonthlyPayment(BigDecimal principal, BigDecimal annualInterestRate, int termMonths) {
        // Convert annual interest rate to monthly
        BigDecimal monthlyInterestRate = annualInterestRate.divide(MONTHS_IN_YEAR, 10, RoundingMode.HALF_UP)
                                                          .divide(new BigDecimal("100"), 10, RoundingMode.HALF_UP);
        
        // Calculate monthly payment using the loan amortization formula
        // P * (r * (1 + r)^n) / ((1 + r)^n - 1)
        // where P = principal, r = monthly interest rate, n = number of months
        
        BigDecimal onePlusRate = BigDecimal.ONE.add(monthlyInterestRate);
        BigDecimal rateFactorPow = onePlusRate.pow(termMonths);
        
        BigDecimal numerator = monthlyInterestRate.multiply(rateFactorPow);
        BigDecimal denominator = rateFactorPow.subtract(BigDecimal.ONE);
        
        return principal.multiply(numerator)
                       .divide(denominator, 2, RoundingMode.HALF_UP);
    }
    
    public BigDecimal calculateTotalInterest(BigDecimal monthlyPayment, int termMonths, BigDecimal principal) {
        BigDecimal totalPayment = monthlyPayment.multiply(new BigDecimal(termMonths));
        return totalPayment.subtract(principal).setScale(2, RoundingMode.HALF_UP);
    }
    
    public boolean isEligibleForLoan(BigDecimal requestedAmount, BigDecimal monthlyIncome) {
        // Implement loan eligibility rules
        // Example: Monthly payment should not exceed 40% of monthly income
        BigDecimal maxMonthlyPayment = monthlyIncome.multiply(new BigDecimal("0.40"));
        BigDecimal calculatedMonthlyPayment = calculateMonthlyPayment(
            requestedAmount,
            new BigDecimal("12.00"), // Example: 12% annual interest rate
            36                       // Example: 3-year term
        );
        
        return calculatedMonthlyPayment.compareTo(maxMonthlyPayment) <= 0;
    }
}