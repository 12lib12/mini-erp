package com.minierp.controller;

import com.minierp.dto.common.ApiResponse;
import com.minierp.dto.common.PageResponse;
import com.minierp.dto.request.SalesOrderRequest;
import com.minierp.dto.response.SalesOrderResponse;
import com.minierp.service.SalesOrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import static com.minierp.dto.common.ApiResponse.ok;

@RestController
@RequestMapping("/api/v1/sales-orders")
@RequiredArgsConstructor
public class SalesOrderController {
    private final SalesOrderService soService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<SalesOrderResponse>>> list(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ok(PageResponse.from(soService.findAll(status, search, pageable))));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<SalesOrderResponse>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ok(soService.findById(id)));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ResponseEntity<ApiResponse<SalesOrderResponse>> create(@Valid @RequestBody SalesOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ok(soService.create(request)));
    }

    @PatchMapping("/{id}/confirm")
    public ResponseEntity<ApiResponse<SalesOrderResponse>> confirm(@PathVariable Long id) {
        return ResponseEntity.ok(ok(soService.confirm(id)));
    }

    @PatchMapping("/{id}/ship")
    public ResponseEntity<ApiResponse<SalesOrderResponse>> ship(@PathVariable Long id) {
        return ResponseEntity.ok(ok(soService.ship(id)));
    }
}
