package com.minierp.controller;

import com.minierp.dto.common.ApiResponse;
import com.minierp.dto.common.PageResponse;
import com.minierp.dto.response.InventoryResponse;
import com.minierp.service.InventoryService;
import lombok.RequiredArgsConstructor;
import com.minierp.dto.response.InventorySummaryResponse;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import static com.minierp.dto.common.ApiResponse.ok;

@RestController
@RequestMapping("/api/v1/inventory")
@RequiredArgsConstructor
public class InventoryController {
    private final InventoryService inventoryService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<InventoryResponse>>> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long warehouseId,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ok(PageResponse.from(inventoryService.findAll(search, warehouseId, pageable))));
    }

    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<InventorySummaryResponse>> summary() {
        return ResponseEntity.ok(ok(inventoryService.getSummary()));
    }
}
