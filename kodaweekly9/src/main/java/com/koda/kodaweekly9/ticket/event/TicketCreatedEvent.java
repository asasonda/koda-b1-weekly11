package com.koda.kodaweekly9.ticket.event;

public record TicketCreatedEvent(
    Long ticketId,
    Long requesterId
) {
    
}
