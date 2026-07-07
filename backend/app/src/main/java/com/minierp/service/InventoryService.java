package com.minierp.service;

import com.minierp.dto.response.InventoryResponse;
import com.minierp.entity.Inventory;
import com.minierp.repository.InventoryRepository;
import lombok.RequiredArgsConstructor;
import com.minierp.dto.response.InventorySummaryResponse;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InventoryService {
    private final InventoryRepository inventoryRepo;

    @Transactional(readOnly = true)
    public Page<InventoryResponse> findAll(String search, Long warehouseId, Pageable pageable) {
        Page<Inventory> page;
        if (warehouseId != null) {
            page = inventoryRepo.findByWarehouseId(warehouseId, pageable);
        } else {
            page = inventoryRepo.findAll(pageable);
        }
        // Force eager initialization within transaction to avoid LazyInitializationException
        List<InventoryResponse> content = page.getContent().stream().map(this::toResponse).toList();
        return new PageImpl<>(content, pageable, page.getTotalElements());
    }

    @Transactional(readOnly = true)
    public InventorySummaryResponse getSummary() {
        var all = inventoryRepo.findAll();
        // Force eager access to lazy fields within transaction
        List<Inventory> items = all;
        long totalSku = items.size();
        long lowStock = 0, outOfStock = 0, totalQty = 0;
        for (Inventory i : items) {
            totalQty += i.getQtyOnHand();
            int qty = i.getQtyOnHand();
            int min = i.getItem().getMinStock();
            if (qty == 0) outOfStock++;
            else if (qty <= min) lowStock++;
        }
        return InventorySummaryResponse.builder()
                .totalSku(totalSku).lowStockCount(lowStock).outOfStockCount(outOfStock).totalQtyOnHand(totalQty).build();
    }

    private InventoryResponse toResponse(Inventory inv) {
        String status = inv.getQtyOnHand() == 0 ? "Out of Stock" :
                inv.getQtyOnHand() <= inv.getItem().getMinStock() ? "Low Stock" : "Normal";
        return InventoryResponse.builder()
                .itemId(inv.getItem().getId()).itemCode(inv.getItem().getItemCode())
                .itemName(inv.getItem().getItemName()).unit(inv.getItem().getUnit())
                .warehouseId(inv.getWarehouse().getId()).warehouseName(inv.getWarehouse().getName())
                .qtyOnHand(inv.getQtyOnHand()).minStock(inv.getItem().getMinStock()).status(status).build();
    }
}
