package com.minierp.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TrialBalanceResponse {
    private LocalDate asOfDate;
    private List<AccountGroup> accountGroups;
    private BigDecimal totalDebit;
    private BigDecimal totalCredit;
    private boolean balanced;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class AccountGroup {
        private String accountType;
        private List<AccountLine> accounts;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class AccountLine {
        private Long accountId;
        private String accountCode;
        private String accountName;
        private String accountType;
        private BigDecimal debit;
        private BigDecimal credit;
    }
}
