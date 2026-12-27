package com.koda.kodaweekly9.ticketapproval.event;

public record TicketApprovalEvent(
    Long ticketId,
    Long requestedBy,
    Long decidedBy,
    String status
) {}
