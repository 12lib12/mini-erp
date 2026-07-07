package com.minierp.service;

import com.minierp.dto.request.InvoiceRequest;
import com.minierp.dto.response.InvoiceResponse;
import com.minierp.entity.*;
import com.minierp.exception.ResourceNotFoundException;
import com.minierp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InvoiceService {
    private final InvoiceRepository invoiceRepo;
    private final SalesOrderRepository soRepo;
    private final DocumentSequenceService seqService;

    public InvoiceResponse findById(Long id) {
        return toResponse(invoiceRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Invoice", id)));
    }

    @Transactional
    public InvoiceResponse create(InvoiceRequest req) {
        SalesOrder so = soRepo.findById(req.getSoId())
                .orElseThrow(() -> new ResourceNotFoundException("SalesOrder", req.getSoId()));
        Invoice inv = Invoice.builder()
                .invoiceNumber(seqService.nextNumber("INV"))
                .salesOrder(so).customer(so.getCustomer())
                .invoiceDate(req.getInvoiceDate()).dueDate(req.getDueDate())
                .items(new ArrayList<>()).build();

        BigDecimal subtotal = BigDecimal.ZERO;
        int lineNo = 1;
        for (var soi : so.getItems()) {
            BigDecimal amount = soi.getUnitPrice().multiply(BigDecimal.valueOf(soi.getQty()));
            subtotal = subtotal.add(amount);
            inv.getItems().add(InvoiceItem.builder()
                    .invoice(inv).lineNo(lineNo++)
                    .description(soi.getItem().getItemName())
                    .qty(soi.getQty()).unit(soi.getUnit())
                    .unitPrice(soi.getUnitPrice()).amount(amount).build());
        }
        inv.setSubtotal(subtotal);
        inv.setTaxPercent(BigDecimal.ZERO);
        inv.setTaxAmount(BigDecimal.ZERO);
        inv.setGrandTotal(subtotal);
        inv.setPaidAmount(BigDecimal.ZERO);
        inv.setStatus("Unpaid");

        return toResponse(invoiceRepo.save(inv));
    }

    private InvoiceResponse toResponse(Invoice inv) {
        return InvoiceResponse.builder()
                .id(inv.getId()).invoiceNumber(inv.getInvoiceNumber())
                .soNumber(inv.getSalesOrder() != null ? inv.getSalesOrder().getSoNumber() : null)
                .customerId(inv.getCustomer().getId()).customerName(inv.getCustomer().getName())
                .customerAddress(inv.getCustomer().getAddress())
                .invoiceDate(inv.getInvoiceDate()).dueDate(inv.getDueDate())
                .subtotal(inv.getSubtotal()).taxPercent(inv.getTaxPercent())
                .taxAmount(inv.getTaxAmount()).grandTotal(inv.getGrandTotal())
                .paidAmount(inv.getPaidAmount()).status(inv.getStatus())
                .items(inv.getItems().stream().map(i -> InvoiceResponse.LineItem.builder()
                        .lineNo(i.getLineNo()).description(i.getDescription())
                        .qty(i.getQty()).unit(i.getUnit())
                        .unitPrice(i.getUnitPrice()).amount(i.getAmount()).build())
                        .collect(Collectors.toList()))
                .build();
    }
}
