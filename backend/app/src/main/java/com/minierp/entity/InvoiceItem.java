package com.minierp.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "invoice_items", uniqueConstraints = @UniqueConstraint(columnNames = {"invoice_id", "line_no"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class InvoiceItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "invoice_id", nullable = false) private Invoice invoice;
    @Column(name = "line_no", nullable = false) private Integer lineNo;
    @Column(nullable = false, length = 500) private String description;
    @Column(nullable = false) private Integer qty;
    @Column(nullable = false, length = 10) @Builder.Default private String unit = "pcs";
    @Column(name = "unit_price", nullable = false, precision = 15, scale = 2) private BigDecimal unitPrice;
    @Column(nullable = false, precision = 15, scale = 2) private BigDecimal amount;
}
