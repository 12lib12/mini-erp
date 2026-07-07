package com.minierp.service;

import com.minierp.dto.request.ItemRequest;
import com.minierp.dto.response.ItemResponse;
import com.minierp.entity.Inventory;
import com.minierp.entity.Item;
import com.minierp.exception.BadRequestException;
import com.minierp.exception.ResourceNotFoundException;
import com.minierp.repository.InventoryRepository;
import com.minierp.repository.ItemRepository;
import com.minierp.repository.WarehouseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ItemService {
    private final ItemRepository itemRepo;
    private final InventoryRepository inventoryRepo;
    private final WarehouseRepository warehouseRepo;

    public Page<ItemResponse> findAll(String search, String category, Pageable pageable) {
        Page<Item> page;
        if (search != null && !search.isBlank()) {
            page = itemRepo.findByItemNameContainingIgnoreCaseAndActiveTrue(search, pageable);
        } else {
            page = itemRepo.findByActiveTrue(pageable);
        }
        return page.map(this::toResponse);
    }

    public ItemResponse findById(Long id) {
        return toResponse(itemRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Item", id)));
    }

    @Transactional
    public ItemResponse create(ItemRequest req) {
        if (itemRepo.findByItemCode(req.getItemCode()).isPresent()) {
            throw new BadRequestException("Item code already exists");
        }
        Item item = Item.builder()
                .itemCode(req.getItemCode()).itemName(req.getItemName())
                .unit(req.getUnit() != null ? req.getUnit() : "pcs")
                .category(req.getCategory() != null ? req.getCategory() : "Others")
                .costPrice(req.getCostPrice()).sellPrice(req.getSellPrice())
                .minStock(req.getMinStock() != null ? req.getMinStock() : 0)
                .description(req.getDescription()).build();
        item = itemRepo.save(item);

        // Auto-create inventory records for all warehouses (qty 0)
        final Item savedItem = item;
        warehouseRepo.findAll().forEach(wh -> {
            if (inventoryRepo.findByItemIdAndWarehouseId(savedItem.getId(), wh.getId()).isEmpty()) {
                inventoryRepo.save(Inventory.builder()
                        .item(savedItem).warehouse(wh).qtyOnHand(0).build());
            }
        });
        return toResponse(item);
    }

    @Transactional
    public ItemResponse update(Long id, ItemRequest req) {
        Item item = itemRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Item", id));
        item.setItemCode(req.getItemCode());
        item.setItemName(req.getItemName());
        item.setUnit(req.getUnit());
        item.setCategory(req.getCategory());
        item.setCostPrice(req.getCostPrice());
        item.setSellPrice(req.getSellPrice());
        item.setMinStock(req.getMinStock());
        item.setDescription(req.getDescription());
        return toResponse(itemRepo.save(item));
    }

    @Transactional
    public void delete(Long id) {
        Item item = itemRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Item", id));
        item.setActive(false);
        itemRepo.save(item);
    }

    private ItemResponse toResponse(Item item) {
        int totalStock = inventoryRepo.findByItemIdAndWarehouseId(item.getId(), 1L)
                .map(Inventory::getQtyOnHand).orElse(0);
        return ItemResponse.builder()
                .id(item.getId()).itemCode(item.getItemCode()).itemName(item.getItemName())
                .unit(item.getUnit()).category(item.getCategory())
                .costPrice(item.getCostPrice()).sellPrice(item.getSellPrice())
                .minStock(item.getMinStock()).stock(totalStock)
                .description(item.getDescription()).active(item.getActive())
                .createdAt(item.getCreatedAt()).build();
    }
}
