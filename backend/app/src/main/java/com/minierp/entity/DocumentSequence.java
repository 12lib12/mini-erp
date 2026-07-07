package com.minierp.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "document_sequences")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@IdClass(DocumentSequenceId.class)
public class DocumentSequence {
    @Id @Column(name = "doc_type", length = 20) private String docType;
    @Id @Column(name = "year_month", length = 6) private String yearMonth;
    @Column(name = "last_seq") @Builder.Default private Integer lastSeq = 0;
}
