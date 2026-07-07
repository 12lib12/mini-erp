package com.minierp.repository;

import com.minierp.entity.DocumentSequence;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DocumentSequenceRepository extends JpaRepository<com.minierp.entity.DocumentSequence, com.minierp.entity.DocumentSequenceId> {
    java.util.Optional<DocumentSequence> findByDocTypeAndYearMonth(String docType, String yearMonth);
}
