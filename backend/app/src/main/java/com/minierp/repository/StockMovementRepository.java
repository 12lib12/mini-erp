package com.minierp.repository;

import com.minierp.entity.StockMovement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface StockMovementRepository extends JpaRepository<StockMovement, Long> {
    java.util.List<StockMovement> findByReferenceTypeAndReferenceId(String referenceType, Long referenceId);
}
