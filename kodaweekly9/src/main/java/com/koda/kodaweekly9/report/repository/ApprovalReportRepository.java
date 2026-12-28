package com.koda.kodaweekly9.report.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.koda.kodaweekly9.ticketapproval.models.TicketApproval;

public interface ApprovalReportRepository extends JpaRepository<TicketApproval, Long> {
    @EntityGraph(attributePaths = {
        "ticket",
        "requestedBy",
        "decidedBy"
    })
    Page<TicketApproval> findAllByOrderByIdAsc(Pageable pageable);
}
