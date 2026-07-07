package com.minierp.repository;

import com.minierp.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    java.util.List<Invoice> findByStatusInAndDueDateBefore(java.util.List<String> statuses, java.time.LocalDate date);
}
