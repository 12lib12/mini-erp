package com.minierp.dto.response;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class InventorySummaryResponse {
    private long totalSku;
    private long lowStockCount;
    private long outOfStockCount;
    private long totalQtyOnHand;
}
