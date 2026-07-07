package com.minierp.repository;

import com.minierp.entity.JournalEntryLine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface JournalEntryLineRepository extends JpaRepository<JournalEntryLine, Long> {
    @org.springframework.data.jpa.repository.Query("SELECT jl FROM JournalEntryLine jl JOIN jl.journalEntry je WHERE je.entryDate <= :asOfDate")
    java.util.List<JournalEntryLine> findAllByEntryDateBefore(@org.springframework.data.repository.query.Param("asOfDate") java.time.LocalDate asOfDate);
}
