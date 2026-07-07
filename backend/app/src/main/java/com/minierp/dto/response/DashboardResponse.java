package com.minierp.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DashboardResponse {
    private Stats stats;
    private List<MonthlyRevenue> monthlyRevenue;
    private List<SalesByCategory> salesByCategory;
    private List<LowStockItem> lowStockItems;
    private List<OverdueReceivable> overdueReceivables;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Stats {
        private long totalItems;
        private BigDecimal totalSalesMonth;
        private BigDecimal monthlyRevenue;
        private long lowStockCount;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class MonthlyRevenue {
        private String month;
        private BigDecimal revenue;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class SalesByCategory {
        private String category;
        private int percentage;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class LowStockItem {
        private Long itemId;
        private String itemName;
        private int stock;
        private int minStock;
        private String status;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class OverdueReceivable {
        private String customerName;
        private String invoiceNumber;
        private LocalDate dueDate;
        private BigDecimal amount;
    }
}
