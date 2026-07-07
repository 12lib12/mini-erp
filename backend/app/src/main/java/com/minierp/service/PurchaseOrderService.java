package com.minierp.service;

import com.minierp.dto.request.PurchaseOrderRequest;
import com.minierp.dto.response.PurchaseOrderResponse;
import com.minierp.entity.*;
import com.minierp.exception.BadRequestException;
import com.minierp.exception.BusinessRuleException;
import com.minierp.exception.ResourceNotFoundException;
import com.minierp.repository.*;
import com.minierp.security.CustomUserDetails;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PurchaseOrderService {
    private final PurchaseOrderRepository poRepo;
    private final ItemRepository itemRepo;
    private final SupplierRepository supplierRepo;
    private final InventoryRepository inventoryRepo;
    private final StockMovementRepository movementRepo;
    private final WarehouseRepository warehouseRepo;
    private final DocumentSequenceService seqService;
    private final JournalEntryRepository journalRepo;
    private final JournalEntryLineRepository journalLineRepo;

    public Page<PurchaseOrderResponse> findAll(String status, String search, Pageable pageable) {
        Page<PurchaseOrder> page;
        if (status != null && !status.isBlank()) {
            page = poRepo.findByStatus(status, pageable);
        } else if (search != null && !search.isBlank()) {
            page = poRepo.findByPoNumberContainingIgnoreCase(search, pageable);
        } else {
            page = poRepo.findAll(pageable);
        }
        return page.map(this::toResponse);
    }

    public PurchaseOrderResponse findById(Long id) {
        return toResponse(poRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("PurchaseOrder", id)));
    }

    @Transactional
    public PurchaseOrderResponse create(PurchaseOrderRequest req) {
        Supplier supplier = supplierRepo.findById(req.getSupplierId())
                .orElseThrow(() -> new ResourceNotFoundException("Supplier", req.getSupplierId()));
        PurchaseOrder po = PurchaseOrder.builder()
                .poNumber(seqService.nextNumber("PO"))
                .supplier(supplier).poDate(req.getPoDate()).notes(req.getNotes())
                .items(new ArrayList<>()).build();

        BigDecimal subtotal = BigDecimal.ZERO;
        int lineNo = 1;
        for (var line : req.getItems()) {
            Item item = itemRepo.findById(line.getItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Item", line.getItemId()));
            BigDecimal lineSubtotal = line.getUnitPrice().multiply(BigDecimal.valueOf(line.getQty()));
            subtotal = subtotal.add(lineSubtotal);
            PurchaseOrderItem poi = PurchaseOrderItem.builder()
                    .purchaseOrder(po).lineNo(lineNo++).item(item)
                    .qty(line.getQty()).unit(item.getUnit())
                    .unitPrice(line.getUnitPrice()).subtotal(lineSubtotal).build();
            po.getItems().add(poi);
        }
        po.setSubtotal(subtotal);
        po.setTaxPercent(BigDecimal.ZERO);
        po.setTaxAmount(BigDecimal.ZERO);
        po.setGrandTotal(subtotal);
        Long userId = ((CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getUserId();
        po.setCreatedBy(User.builder().id(userId).build());

        return toResponse(poRepo.save(po));
    }

    @Transactional
    public PurchaseOrderResponse confirm(Long id) {
        PurchaseOrder po = poRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("PurchaseOrder", id));
        if (!"Draft".equals(po.getStatus())) throw new BusinessRuleException("Only Draft PO can be confirmed");
        po.setStatus("Confirmed");
        return toResponse(poRepo.save(po));
    }

    @Transactional
    public PurchaseOrderResponse receive(Long id) {
        PurchaseOrder po = poRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("PurchaseOrder", id));
        if (!"Confirmed".equals(po.getStatus())) throw new BusinessRuleException("Only Confirmed PO can be received");

        Warehouse mainWh = warehouseRepo.findById(1L).orElseThrow();
        Long userId = ((CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getUserId();

        for (var poi : po.getItems()) {
            Inventory inv = inventoryRepo.findByItemIdAndWarehouseId(poi.getItem().getId(), mainWh.getId())
                    .orElseGet(() -> Inventory.builder().item(poi.getItem()).warehouse(mainWh).qtyOnHand(0).build());
            int before = inv.getQtyOnHand();
            int after = before + poi.getQty();
            inv.setQtyOnHand(after);
            inventoryRepo.save(inv);

            StockMovement mov = StockMovement.builder()
                    .item(poi.getItem()).warehouse(mainWh)
                    .movementType("IN").referenceType("PURCHASE_ORDER").referenceId(po.getId())
                    .qtyChange(poi.getQty()).qtyBefore(before).qtyAfter(after)
                    .notes("PO Receive: " + po.getPoNumber())
                    .createdBy(User.builder().id(userId).build()).build();
            movementRepo.save(mov);
        }
        po.setStatus("Received");
        po = poRepo.save(po);

        // Auto-generate journal entry: DEBIT Inventory(1-1300), CREDIT Accounts Payable(2-2100)
        JournalEntry je = JournalEntry.builder()
                .journalNumber(seqService.nextNumber("JR"))
                .entryDate(LocalDate.now())
                .description("PO Receive: " + po.getPoNumber())
                .referenceType("PURCHASE_ORDER").referenceId(po.getId())
                .createdBy(User.builder().id(userId).build())
                .lines(new ArrayList<>()).build();
        je.getLines().add(JournalEntryLine.builder().journalEntry(je)
                .account(ChartOfAccount.builder().id(3L).build())
                .debit(po.getGrandTotal()).credit(BigDecimal.ZERO).description("Inventory").build());
        je.getLines().add(JournalEntryLine.builder().journalEntry(je)
                .account(ChartOfAccount.builder().id(5L).build())
                .debit(BigDecimal.ZERO).credit(po.getGrandTotal()).description("Accounts Payable").build());
        journalRepo.save(je);

        return toResponse(po);
    }

    private PurchaseOrderResponse toResponse(PurchaseOrder po) {
        return PurchaseOrderResponse.builder()
                .id(po.getId()).poNumber(po.getPoNumber())
                .supplierId(po.getSupplier().getId()).supplierName(po.getSupplier().getName())
                .poDate(po.getPoDate()).notes(po.getNotes())
                .subtotal(po.getSubtotal()).taxPercent(po.getTaxPercent())
                .taxAmount(po.getTaxAmount()).grandTotal(po.getGrandTotal())
                .status(po.getStatus())
                .createdBy(po.getCreatedBy() != null ? po.getCreatedBy().getUsername() : null)
                .createdAt(po.getCreatedAt())
                .items(po.getItems().stream().map(i -> PurchaseOrderResponse.LineItem.builder()
                        .lineNo(i.getLineNo()).itemId(i.getItem().getId()).itemName(i.getItem().getItemName())
                        .qty(i.getQty()).unit(i.getUnit()).unitPrice(i.getUnitPrice()).subtotal(i.getSubtotal()).build())
                        .collect(Collectors.toList()))
                .build();
    }
}
