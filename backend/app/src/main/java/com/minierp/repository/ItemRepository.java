package com.minierp.repository;

import com.minierp.entity.Item;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ItemRepository extends JpaRepository<Item, Long> {
    java.util.Optional<Item> findByItemCode(String itemCode);
    org.springframework.data.domain.Page<Item> findByItemNameContainingIgnoreCaseAndActiveTrue(String name, org.springframework.data.domain.Pageable pageable);
    org.springframework.data.domain.Page<Item> findByActiveTrue(org.springframework.data.domain.Pageable pageable);
}
