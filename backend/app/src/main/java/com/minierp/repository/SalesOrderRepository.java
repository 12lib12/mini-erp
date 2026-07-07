package com.minierp.repository;

import com.minierp.entity.SalesOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SalesOrderRepository extends JpaRepository<SalesOrder, Long> {
    org.springframework.data.domain.Page<SalesOrder> findByStatus(String status, org.springframework.data.domain.Pageable pageable);
    org.springframework.data.domain.Page<SalesOrder> findBySoNumberContainingIgnoreCase(String soNumber, org.springframework.data.domain.Pageable pageable);
}
