package com.minierp.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "journal_entry_lines")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class JournalEntryLine {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "journal_id", nullable = false) private JournalEntry journalEntry;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "account_id", nullable = false) private ChartOfAccount account;
    @Column(nullable = false, precision = 15, scale = 2) @Builder.Default private BigDecimal debit = BigDecimal.ZERO;
    @Column(nullable = false, precision = 15, scale = 2) @Builder.Default private BigDecimal credit = BigDecimal.ZERO;
    @Column(length = 500) private String description;
}
