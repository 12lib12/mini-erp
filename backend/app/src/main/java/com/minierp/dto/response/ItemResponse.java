package com.minierp.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ItemResponse {
    private Long id;
    private String itemCode;
    private String itemName;
    private String unit;
    private String category;
    private BigDecimal costPrice;
    private BigDecimal sellPrice;
    private Integer minStock;
    private Integer stock;
    private String description;
    private Boolean active;
    private LocalDateTime createdAt;
}
