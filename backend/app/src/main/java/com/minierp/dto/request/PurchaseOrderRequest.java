package com.minierp.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class PurchaseOrderRequest {
    @NotNull private Long supplierId;
    @NotNull private LocalDate poDate;
    private String notes;
    @NotEmpty private List<LineItem> items;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class LineItem {
        @NotNull private Long itemId;
        @NotNull @PositiveOrZero private Integer qty;
        @NotNull @PositiveOrZero private BigDecimal unitPrice;
    }
}
