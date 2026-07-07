package com.minierp.controller;

import com.minierp.dto.common.ApiResponse;
import com.minierp.dto.response.DropdownResponse;
import com.minierp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

import static com.minierp.dto.common.ApiResponse.ok;

@RestController
@RequestMapping("/api/v1/dropdowns")
@RequiredArgsConstructor
public class DropdownController {
    private final ItemRepository itemRepo;
    private final SupplierRepository supplierRepo;
    private final CustomerRepository customerRepo;
    private final WarehouseRepository warehouseRepo;

    @GetMapping("/items")
    public ResponseEntity<ApiResponse<List<DropdownResponse>>> items() {
        List<DropdownResponse> list = itemRepo.findByActiveTrue(org.springframework.data.domain.Pageable.unpaged())
                .map(i -> DropdownResponse.builder().value(i.getId()).label(i.getItemCode() + " - " + i.getItemName()).build())
                .getContent();
        return ResponseEntity.ok(ok(list));
    }

    @GetMapping("/suppliers")
    public ResponseEntity<ApiResponse<List<DropdownResponse>>> suppliers() {
        List<DropdownResponse> list = supplierRepo.findAll().stream()
                .filter(s -> s.getActive())
                .collect(Collectors.toMap(
                    s -> s.getName(),
                    s -> DropdownResponse.builder().value(s.getId()).label(s.getName()).build(),
                    (a, b) -> a))
                .values().stream().collect(Collectors.toList());
        return ResponseEntity.ok(ok(list));
    }

    @GetMapping("/customers")
    public ResponseEntity<ApiResponse<List<DropdownResponse>>> customers() {
        List<DropdownResponse> list = customerRepo.findAll().stream()
                .filter(c -> c.getActive())
                .collect(Collectors.toMap(
                    c -> c.getName(),
                    c -> DropdownResponse.builder().value(c.getId()).label(c.getName()).build(),
                    (a, b) -> a))
                .values().stream().collect(Collectors.toList());
        return ResponseEntity.ok(ok(list));
    }

    @GetMapping("/warehouses")
    public ResponseEntity<ApiResponse<List<DropdownResponse>>> warehouses() {
        List<DropdownResponse> list = warehouseRepo.findAll().stream()
                .map(w -> DropdownResponse.builder().value(w.getId()).label(w.getName()).build())
                .collect(Collectors.toList());
        return ResponseEntity.ok(ok(list));
    }

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<String>>> categories() {
        return ResponseEntity.ok(ok(List.of("Electronics", "Office Supplies", "Furniture", "Others")));
    }

    @GetMapping("/units")
    public ResponseEntity<ApiResponse<List<String>>> units() {
        return ResponseEntity.ok(ok(List.of("pcs", "kg", "liter", "box")));
    }
}
