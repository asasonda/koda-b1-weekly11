package com.koda.kodaweekly9.report.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.koda.kodaweekly9.ticket.models.Ticket;

public interface TicketReportRepository extends JpaRepository<Ticket, Long> {
    @EntityGraph(attributePaths = {
        "category",
        "supportTeam",
        "assignee"
    })
    Page<Ticket> findAllByOrderByIdAsc(Pageable pageable);
}
