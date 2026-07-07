package com.minierp.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "chart_of_accounts")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ChartOfAccount {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "account_code", nullable = false, unique = true, length = 20) private String accountCode;
    @Column(name = "account_name", nullable = false, length = 200) private String accountName;
    @Column(name = "account_type", nullable = false, length = 20) private String accountType;
    @Column(name = "normal_balance", nullable = false, length = 6) @Builder.Default private String normalBalance = "Debit";
    @Builder.Default private Boolean active = true;
    @Column(name = "created_at", nullable = false, updatable = false) private LocalDateTime createdAt;
    @Column(name = "updated_at", nullable = false) private LocalDateTime updatedAt;
    @PrePersist void onCreate() { createdAt = updatedAt = LocalDateTime.now(); }
    @PreUpdate void onUpdate() { updatedAt = LocalDateTime.now(); }
}
