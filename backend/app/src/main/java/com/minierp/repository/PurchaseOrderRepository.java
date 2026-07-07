package com.minierp.repository;

import com.minierp.entity.PurchaseOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {
    org.springframework.data.domain.Page<PurchaseOrder> findByStatus(String status, org.springframework.data.domain.Pageable pageable);
    org.springframework.data.domain.Page<PurchaseOrder> findByPoNumberContainingIgnoreCase(String poNumber, org.springframework.data.domain.Pageable pageable);
}
