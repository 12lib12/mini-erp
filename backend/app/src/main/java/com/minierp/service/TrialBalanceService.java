package com.minierp.service;

import com.minierp.dto.response.TrialBalanceResponse;
import com.minierp.entity.*;
import com.minierp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TrialBalanceService {
    private final ChartOfAccountRepository coaRepo;
    private final JournalEntryLineRepository lineRepo;

    public TrialBalanceResponse getTrialBalance(LocalDate asOfDate) {
        List<ChartOfAccount> accounts = coaRepo.findAll();
        List<JournalEntryLine> lines = lineRepo.findAllByEntryDateBefore(asOfDate);

        Map<Long, BigDecimal[]> balances = new HashMap<>();
        for (var line : lines) {
            balances.computeIfAbsent(line.getAccount().getId(), k -> new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO});
            BigDecimal[] b = balances.get(line.getAccount().getId());
            b[0] = b[0].add(line.getDebit());
            b[1] = b[1].add(line.getCredit());
        }

        Map<String, List<TrialBalanceResponse.AccountLine>> groups = new LinkedHashMap<>();
        BigDecimal totalDebit = BigDecimal.ZERO, totalCredit = BigDecimal.ZERO;

        for (var acc : accounts) {
            BigDecimal[] b = balances.getOrDefault(acc.getId(), new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO});
            totalDebit = totalDebit.add(b[0]);
            totalCredit = totalCredit.add(b[1]);
            groups.computeIfAbsent(acc.getAccountType(), k -> new ArrayList<>())
                    .add(TrialBalanceResponse.AccountLine.builder()
                            .accountId(acc.getId()).accountCode(acc.getAccountCode())
                            .accountName(acc.getAccountName()).accountType(acc.getAccountType())
                            .debit(b[0]).credit(b[1]).build());
        }

        List<TrialBalanceResponse.AccountGroup> accountGroups = groups.entrySet().stream()
                .map(e -> TrialBalanceResponse.AccountGroup.builder().accountType(e.getKey()).accounts(e.getValue()).build())
                .collect(Collectors.toList());

        return TrialBalanceResponse.builder()
                .asOfDate(asOfDate).accountGroups(accountGroups)
                .totalDebit(totalDebit).totalCredit(totalCredit)
                .balanced(totalDebit.compareTo(totalCredit) == 0).build();
    }
}
