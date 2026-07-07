package com.minierp.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PurchaseOrderResponse {
    private Long id;
    private String poNumber;
    private Long supplierId;
    private String supplierName;
    private LocalDate poDate;
    private String notes;
    private BigDecimal subtotal;
    private BigDecimal taxPercent;
    private BigDecimal taxAmount;
    private BigDecimal grandTotal;
    private String status;
    private String createdBy;
    private LocalDateTime createdAt;
    private List<LineItem> items;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class LineItem {
        private Integer lineNo;
        private Long itemId;
        private String itemName;
        private Integer qty;
        private String unit;
        private BigDecimal unitPrice;
        private BigDecimal subtotal;
    }
}
