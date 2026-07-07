package com.minierp.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.*;
import java.math.BigDecimal;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ItemRequest {
    @NotBlank(message = "Item code is required")
    private String itemCode;
    @NotBlank(message = "Item name is required")
    private String itemName;
    @NotBlank(message = "Unit is required")
    private String unit;
    private String category;
    @NotNull @PositiveOrZero private BigDecimal costPrice;
    @NotNull @PositiveOrZero private BigDecimal sellPrice;
    @PositiveOrZero private Integer minStock;
    private String description;
}
