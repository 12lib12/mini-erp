package com.minierp.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class InvoiceResponse {
    private Long id;
    private String invoiceNumber;
    private String soNumber;
    private Long customerId;
    private String customerName;
    private String customerAddress;
    private LocalDate invoiceDate;
    private LocalDate dueDate;
    private BigDecimal subtotal;
    private BigDecimal taxPercent;
    private BigDecimal taxAmount;
    private BigDecimal grandTotal;
    private BigDecimal paidAmount;
    private String status;
    private List<LineItem> items;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class LineItem {
        private Integer lineNo;
        private String description;
        private Integer qty;
        private String unit;
        private BigDecimal unitPrice;
        private BigDecimal amount;
    }
}
