package com.koda.kodaweekly9.ticket.event;

public record TicketAssignmentEvent(
    Long ticketId,
    Long assigneeId,
    boolean reassigned
) {}
