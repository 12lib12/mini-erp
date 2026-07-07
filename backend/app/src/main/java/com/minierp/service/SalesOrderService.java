package com.minierp.service;

import com.minierp.dto.request.SalesOrderRequest;
import com.minierp.dto.response.SalesOrderResponse;
import com.minierp.entity.*;
import com.minierp.exception.BusinessRuleException;
import com.minierp.exception.ResourceNotFoundException;
import com.minierp.repository.*;
import com.minierp.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SalesOrderService {
    private final SalesOrderRepository soRepo;
    private final ItemRepository itemRepo;
    private final CustomerRepository customerRepo;
    private final InventoryRepository inventoryRepo;
    private final StockMovementRepository movementRepo;
    private final WarehouseRepository warehouseRepo;
    private final DocumentSequenceService seqService;
    private final InvoiceRepository invoiceRepo;
    private final JournalEntryRepository journalRepo;

    public Page<SalesOrderResponse> findAll(String status, String search, Pageable pageable) {
        Page<SalesOrder> page;
        if (status != null && !status.isBlank()) page = soRepo.findByStatus(status, pageable);
        else if (search != null && !search.isBlank()) page = soRepo.findBySoNumberContainingIgnoreCase(search, pageable);
        else page = soRepo.findAll(pageable);
        return page.map(this::toResponse);
    }

    public SalesOrderResponse findById(Long id) {
        return toResponse(soRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("SalesOrder", id)));
    }

    @Transactional
    public SalesOrderResponse create(SalesOrderRequest req) {
        Customer customer = customerRepo.findById(req.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer", req.getCustomerId()));
        SalesOrder so = SalesOrder.builder()
                .soNumber(seqService.nextNumber("SO"))
                .customer(customer).soDate(req.getSoDate()).notes(req.getNotes())
                .items(new ArrayList<>()).build();
        BigDecimal subtotal = BigDecimal.ZERO;
        int lineNo = 1;
        for (var line : req.getItems()) {
            Item item = itemRepo.findById(line.getItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Item", line.getItemId()));
            BigDecimal lineSubtotal = line.getUnitPrice().multiply(BigDecimal.valueOf(line.getQty()));
            subtotal = subtotal.add(lineSubtotal);
            so.getItems().add(SalesOrderItem.builder()
                    .salesOrder(so).lineNo(lineNo++).item(item)
                    .qty(line.getQty()).unit(item.getUnit())
                    .unitPrice(line.getUnitPrice()).subtotal(lineSubtotal).build());
        }
        so.setSubtotal(subtotal);
        so.setTaxPercent(BigDecimal.ZERO);
        so.setGrandTotal(subtotal);
        Long userId = ((CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getUserId();
        so.setCreatedBy(User.builder().id(userId).build());
        return toResponse(soRepo.save(so));
    }

    @Transactional
    public SalesOrderResponse confirm(Long id) {
        SalesOrder so = soRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("SalesOrder", id));
        if (!"Pending".equals(so.getStatus())) throw new BusinessRuleException("Only Pending SO can be confirmed");
        so.setStatus("Confirmed");
        return toResponse(soRepo.save(so));
    }

    @Transactional
    public SalesOrderResponse ship(Long id) {
        SalesOrder so = soRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("SalesOrder", id));
        if (!"Confirmed".equals(so.getStatus())) throw new BusinessRuleException("Only Confirmed SO can be shipped");

        Warehouse mainWh = warehouseRepo.findById(1L).orElseThrow();
        Long userId = ((CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getUserId();

        for (var soi : so.getItems()) {
            Inventory inv = inventoryRepo.findByItemIdAndWarehouseId(soi.getItem().getId(), mainWh.getId())
                    .orElseThrow(() -> new BusinessRuleException("No stock for item: " + soi.getItem().getItemName()));
            if (inv.getQtyOnHand() < soi.getQty()) {
                throw new BusinessRuleException("Insufficient stock for: " + soi.getItem().getItemName());
            }
            int before = inv.getQtyOnHand();
            int after = before - soi.getQty();
            inv.setQtyOnHand(after);
            inventoryRepo.save(inv);

            movementRepo.save(StockMovement.builder()
                    .item(soi.getItem()).warehouse(mainWh)
                    .movementType("OUT").referenceType("SALES_ORDER").referenceId(so.getId())
                    .qtyChange(-soi.getQty()).qtyBefore(before).qtyAfter(after)
                    .notes("SO Ship: " + so.getSoNumber())
                    .createdBy(User.builder().id(userId).build()).build());
        }
        so.setStatus("Shipped");
        so = soRepo.save(so);

        // Auto-generate invoice
        Invoice inv = Invoice.builder()
                .invoiceNumber(seqService.nextNumber("INV"))
                .salesOrder(so)
                .customer(so.getCustomer())
                .invoiceDate(so.getSoDate())
                .dueDate(so.getSoDate().plusDays(30))
                .subtotal(so.getSubtotal())
                .taxPercent(so.getTaxPercent())
                .taxAmount(so.getTaxAmount())
                .grandTotal(so.getGrandTotal())
                .paidAmount(BigDecimal.ZERO)
                .status("Unpaid")
                .items(new ArrayList<>())
                .build();

        int invLineNo = 1;
        for (var soi : so.getItems()) {
            BigDecimal amount = soi.getUnitPrice().multiply(BigDecimal.valueOf(soi.getQty()));
            inv.getItems().add(InvoiceItem.builder()
                    .invoice(inv)
                    .lineNo(invLineNo++)
                    .description(soi.getItem().getItemName())
                    .qty(soi.getQty())
                    .unit(soi.getUnit())
                    .unitPrice(soi.getUnitPrice())
                    .amount(amount)
                    .build());
        }
        invoiceRepo.save(inv);

        // Auto-generate journal entry: DEBIT Accounts Receivable(1-1200), CREDIT Sales Revenue(4-1100)
        JournalEntry je = JournalEntry.builder()
                .journalNumber(seqService.nextNumber("JR"))
                .entryDate(java.time.LocalDate.now())
                .description("SO Ship: " + so.getSoNumber())
                .referenceType("SALES_ORDER").referenceId(so.getId())
                .createdBy(User.builder().id(userId).build())
                .lines(new ArrayList<>()).build();
        je.getLines().add(JournalEntryLine.builder().journalEntry(je)
                .account(ChartOfAccount.builder().id(2L).build())
                .debit(so.getGrandTotal()).credit(BigDecimal.ZERO).description("Accounts Receivable").build());
        je.getLines().add(JournalEntryLine.builder().journalEntry(je)
                .account(ChartOfAccount.builder().id(9L).build())
                .debit(BigDecimal.ZERO).credit(so.getGrandTotal()).description("Sales Revenue").build());
        journalRepo.save(je);

        return toResponse(so);
    }

    private SalesOrderResponse toResponse(SalesOrder so) {
        return SalesOrderResponse.builder()
                .id(so.getId()).soNumber(so.getSoNumber())
                .customerId(so.getCustomer().getId()).customerName(so.getCustomer().getName())
                .soDate(so.getSoDate()).notes(so.getNotes())
                .subtotal(so.getSubtotal()).taxPercent(so.getTaxPercent())
                .taxAmount(so.getTaxAmount()).grandTotal(so.getGrandTotal())
                .status(so.getStatus())
                .createdBy(so.getCreatedBy() != null ? so.getCreatedBy().getUsername() : null)
                .createdAt(so.getCreatedAt())
                .items(so.getItems().stream().map(i -> SalesOrderResponse.LineItem.builder()
                        .lineNo(i.getLineNo()).itemId(i.getItem().getId()).itemName(i.getItem().getItemName())
                        .qty(i.getQty()).unit(i.getUnit()).unitPrice(i.getUnitPrice()).subtotal(i.getSubtotal()).build())
                        .collect(Collectors.toList()))
                .build();
    }
}
