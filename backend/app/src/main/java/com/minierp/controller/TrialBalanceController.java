package com.minierp.controller;

import com.minierp.dto.common.ApiResponse;
import com.minierp.dto.response.TrialBalanceResponse;
import com.minierp.service.TrialBalanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

import static com.minierp.dto.common.ApiResponse.ok;

@RestController
@RequestMapping("/api/v1/trial-balance")
@RequiredArgsConstructor
public class TrialBalanceController {
    private final TrialBalanceService trialBalanceService;

    @GetMapping
    public ResponseEntity<ApiResponse<TrialBalanceResponse>> get(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate asOfDate) {
        if (asOfDate == null) asOfDate = LocalDate.now();
        return ResponseEntity.ok(ok(trialBalanceService.getTrialBalance(asOfDate)));
    }
}
