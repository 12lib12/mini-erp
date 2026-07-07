package com.minierp.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "sales_order_items", uniqueConstraints = @UniqueConstraint(columnNames = {"so_id", "line_no"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SalesOrderItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "so_id", nullable = false) private SalesOrder salesOrder;
    @Column(name = "line_no", nullable = false) private Integer lineNo;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "item_id", nullable = false) private Item item;
    @Column(nullable = false) private Integer qty;
    @Column(nullable = false, length = 10) @Builder.Default private String unit = "pcs";
    @Column(name = "unit_price", nullable = false, precision = 15, scale = 2) private BigDecimal unitPrice;
    @Column(nullable = false, precision = 15, scale = 2) private BigDecimal subtotal;
}
