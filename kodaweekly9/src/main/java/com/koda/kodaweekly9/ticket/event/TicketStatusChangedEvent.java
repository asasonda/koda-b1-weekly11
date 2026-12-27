package com.koda.kodaweekly9.ticket.event;

public record TicketStatusChangedEvent(
    Long ticketId,
    Long requesterId,
    Long assigneeId,
    String oldStatus,
    String newStatus
) {}
