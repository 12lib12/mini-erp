package com.minierp.entity;

import lombok.*;
import java.io.Serializable;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @EqualsAndHashCode
public class DocumentSequenceId implements Serializable {
    private String docType;
    private String yearMonth;
}
