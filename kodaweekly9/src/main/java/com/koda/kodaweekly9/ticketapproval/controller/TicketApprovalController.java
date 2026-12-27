package com.koda.kodaweekly9.ticketapproval.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.koda.kodaweekly9.ticketapproval.dto.RejectTicketApprovalRequest;
import com.koda.kodaweekly9.ticketapproval.service.TicketApprovalService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
@RequestMapping("/api/v1/ticket-approvals")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPERVISOR')")
public class TicketApprovalController {
    private final TicketApprovalService approvalService;

    @PostMapping("/{ticketId}/approve")
    public ResponseEntity<Void> approve(@PathVariable("ticketId") Long ticketId) {
        approvalService.approve(ticketId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{ticketId}/reject")
    public ResponseEntity<Void> reject(
            @PathVariable Long ticketId,
            @Valid @RequestBody RejectTicketApprovalRequest request
    ) {
        approvalService.reject(ticketId, request.rejectionReason());
        return ResponseEntity.noContent().build();
    }
    
}
