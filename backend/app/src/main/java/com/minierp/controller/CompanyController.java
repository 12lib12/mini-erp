package com.minierp.controller;

import com.minierp.dto.common.ApiResponse;
import com.minierp.dto.request.CompanyRequest;
import com.minierp.dto.response.CompanyResponse;
import com.minierp.service.CompanyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import static com.minierp.dto.common.ApiResponse.ok;

@RestController
@RequestMapping("/api/v1/company")
@RequiredArgsConstructor
public class CompanyController {
    private final CompanyService companyService;

    @GetMapping
    public ResponseEntity<ApiResponse<CompanyResponse>> get() {
        return ResponseEntity.ok(ok(companyService.getCompany()));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<CompanyResponse>> update(@Valid @RequestBody CompanyRequest request) {
        return ResponseEntity.ok(ok(companyService.updateCompany(request)));
    }
}
