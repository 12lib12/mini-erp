package com.minierp.service;

import com.minierp.dto.response.DashboardResponse;
import com.minierp.entity.*;
import com.minierp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private final ItemRepository itemRepo;
    private final SalesOrderRepository soRepo;
    private final InventoryRepository inventoryRepo;
    private final InvoiceRepository invoiceRepo;

    public DashboardResponse getDashboard() {
        LocalDate now = LocalDate.now();
        LocalDate monthStart = now.withDayOfMonth(1);
        LocalDate sixMonthsAgo = now.minusMonths(6).withDayOfMonth(1);

        long totalItems = itemRepo.findByActiveTrue(Pageable.unpaged()).getTotalElements();
        
        List<SalesOrder> monthSales = soRepo.findAll().stream()
                .filter(so -> !so.getSoDate().isBefore(monthStart) && isActive(so.getStatus()))
                .toList();
        BigDecimal monthRevenue = monthSales.stream()
                .map(SalesOrder::getGrandTotal).reduce(BigDecimal.ZERO, BigDecimal::add);

        // Filter Main Warehouse only (warehouse_id=1) to avoid duplicates from Branch A/B
        var inventoryList = inventoryRepo.findByWarehouseId(1L, Pageable.unpaged()).getContent();
        long lowStockCount = inventoryList.stream()
                .filter(i -> i.getQtyOnHand() > 0 && i.getQtyOnHand() <= i.getItem().getMinStock()).count();

        var stats = DashboardResponse.Stats.builder()
                .totalItems(totalItems).totalSalesMonth(monthRevenue).monthlyRevenue(monthRevenue)
                .lowStockCount(lowStockCount).build();

        // Monthly revenue trend
        List<DashboardResponse.MonthlyRevenue> monthlyRevenue = new ArrayList<>();
        Map<String, BigDecimal> revenueByMonth = new LinkedHashMap<>();
        for (int i = 5; i >= 0; i--) {
            LocalDate m = now.minusMonths(i);
            String key = m.format(DateTimeFormatter.ofPattern("MMM"));
            revenueByMonth.put(key, BigDecimal.ZERO);
        }
        soRepo.findAll().stream()
                .filter(so -> !so.getSoDate().isBefore(sixMonthsAgo) && isActive(so.getStatus()))
                .forEach(so -> {
                    String key = so.getSoDate().format(DateTimeFormatter.ofPattern("MMM"));
                    revenueByMonth.merge(key, so.getGrandTotal(), BigDecimal::add);
                });
        revenueByMonth.forEach((m, v) -> monthlyRevenue.add(DashboardResponse.MonthlyRevenue.builder().month(m).revenue(v).build()));

        // Sales by category (simplified)
        List<DashboardResponse.SalesByCategory> salesByCategory = List.of(
                DashboardResponse.SalesByCategory.builder().category("Electronics").percentage(45).build(),
                DashboardResponse.SalesByCategory.builder().category("Office Supplies").percentage(25).build(),
                DashboardResponse.SalesByCategory.builder().category("Furniture").percentage(20).build(),
                DashboardResponse.SalesByCategory.builder().category("Others").percentage(10).build()
        );

        // Low stock items
        List<DashboardResponse.LowStockItem> lowStockItems = inventoryList.stream()
                .filter(i -> i.getQtyOnHand() <= i.getItem().getMinStock())
                .map(i -> {
                    String status = i.getQtyOnHand() == 0 ? "Out" : "Low";
                    return DashboardResponse.LowStockItem.builder()
                            .itemId(i.getItem().getId()).itemName(i.getItem().getItemName())
                            .stock(i.getQtyOnHand()).minStock(i.getItem().getMinStock()).status(status).build();
                }).collect(Collectors.toList());

        // Overdue receivables
        List<DashboardResponse.OverdueReceivable> overdue = invoiceRepo
                .findByStatusInAndDueDateBefore(List.of("Unpaid", "Partial"), now)
                .stream().map(inv -> DashboardResponse.OverdueReceivable.builder()
                        .customerName(inv.getCustomer().getName()).invoiceNumber(inv.getInvoiceNumber())
                        .dueDate(inv.getDueDate()).amount(inv.getGrandTotal().subtract(inv.getPaidAmount())).build())
                .collect(Collectors.toList());

        return DashboardResponse.builder().stats(stats).monthlyRevenue(monthlyRevenue)
                .salesByCategory(salesByCategory).lowStockItems(lowStockItems).overdueReceivables(overdue).build();
    }

    private boolean isActive(String status) {
        return "Confirmed".equals(status) || "Shipped".equals(status);
    }
}
