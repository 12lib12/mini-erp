package com.minierp.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.time.LocalDate;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class InvoiceRequest {
    @NotNull private Long soId;
    @NotNull private LocalDate invoiceDate;
    @NotNull private LocalDate dueDate;
}
