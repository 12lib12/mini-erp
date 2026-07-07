package com.minierp.repository;

import com.minierp.entity.SalesOrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SalesOrderItemRepository extends JpaRepository<SalesOrderItem, Long> {
    @org.springframework.data.jpa.repository.Query("SELECT soi.item.category, SUM(soi.subtotal) FROM SalesOrderItem soi JOIN soi.salesOrder so WHERE so.status IN ('Confirmed', 'Shipped') AND so.soDate >= :since GROUP BY soi.item.category")
    java.util.List<Object[]> sumSalesByCategorySince(@org.springframework.data.repository.query.Param("since") java.time.LocalDate since);
}
