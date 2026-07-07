package com.minierp.service;

import com.minierp.entity.DocumentSequence;
import com.minierp.repository.DocumentSequenceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
public class DocumentSequenceService {
    private final DocumentSequenceRepository seqRepo;
    private static final DateTimeFormatter YM = DateTimeFormatter.ofPattern("yyyyMM");

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public String nextNumber(String docType) {
        String yearMonth = LocalDate.now().format(YM);
        DocumentSequence seq = seqRepo.findByDocTypeAndYearMonth(docType, yearMonth)
                .orElseGet(() -> {
                    DocumentSequence ns = DocumentSequence.builder()
                            .docType(docType).yearMonth(yearMonth).lastSeq(0).build();
                    return seqRepo.save(ns);
                });
        int next = seq.getLastSeq() + 1;
        seq.setLastSeq(next);
        seqRepo.save(seq);
        return docType + "-" + yearMonth + "-" + String.format("%04d", next);
    }
}
