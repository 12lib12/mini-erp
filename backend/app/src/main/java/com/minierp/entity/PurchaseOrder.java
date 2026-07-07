package com.minierp.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "purchase_orders")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PurchaseOrder {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "po_number", nullable = false, unique = true, length = 20)
    private String poNumber;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "supplier_id", nullable = false) private Supplier supplier;
    @Column(name = "po_date", nullable = false) private LocalDate poDate;
    @Column(columnDefinition = "TEXT") private String notes;
    @Column(nullable = false, precision = 15, scale = 2) @Builder.Default private BigDecimal subtotal = BigDecimal.ZERO;
    @Column(name = "tax_percent", nullable = false, precision = 5, scale = 2) @Builder.Default private BigDecimal taxPercent = BigDecimal.ZERO;
    @Column(name = "tax_amount", nullable = false, precision = 15, scale = 2) @Builder.Default private BigDecimal taxAmount = BigDecimal.ZERO;
    @Column(name = "grand_total", nullable = false, precision = 15, scale = 2) @Builder.Default private BigDecimal grandTotal = BigDecimal.ZERO;
    @Column(nullable = false, length = 20) @Builder.Default private String status = "Draft";
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "created_by") private User createdBy;
    @Column(name = "created_at", nullable = false, updatable = false) private LocalDateTime createdAt;
    @Column(name = "updated_at", nullable = false) private LocalDateTime updatedAt;
    @OneToMany(mappedBy = "purchaseOrder", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default private List<PurchaseOrderItem> items = new ArrayList<>();
    @PrePersist void onCreate() { createdAt = updatedAt = LocalDateTime.now(); }
    @PreUpdate void onUpdate() { updatedAt = LocalDateTime.now(); }
}
