package com.koda.kodaweekly9.ticketapproval.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.koda.kodaweekly9.ticketapproval.models.TicketApproval;

public interface TicketApprovalRepository extends JpaRepository<TicketApproval, Long> {
    Optional<TicketApproval> findByTicket_Id(Long ticketId);
}
