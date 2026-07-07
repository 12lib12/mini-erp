package com.minierp.repository;

import com.minierp.entity.Inventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InventoryRepository extends JpaRepository<Inventory, Long> {
    java.util.Optional<Inventory> findByItemIdAndWarehouseId(Long itemId, Long warehouseId);
    org.springframework.data.domain.Page<Inventory> findByWarehouseId(Long warehouseId, org.springframework.data.domain.Pageable pageable);
}
