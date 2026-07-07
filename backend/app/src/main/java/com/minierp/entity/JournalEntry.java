package com.minierp.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "journal_entries")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class JournalEntry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "journal_number", nullable = false, unique = true, length = 20) private String journalNumber;
    @Column(name = "entry_date", nullable = false) private LocalDate entryDate;
    @Column(length = 500) private String description;
    @Column(name = "reference_type", length = 50) private String referenceType;
    @Column(name = "reference_id") private Long referenceId;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "created_by") private User createdBy;
    @Column(name = "created_at", nullable = false, updatable = false) private LocalDateTime createdAt;
    @OneToMany(mappedBy = "journalEntry", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default private List<JournalEntryLine> lines = new ArrayList<>();
    @PrePersist void onCreate() { createdAt = LocalDateTime.now(); }
}
