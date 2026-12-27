package com.koda.kodaweekly9.ticketapproval.event;

public record ApprovalRequestedEvent (
    Long ticketId,
    Long supportTeamId
) {
    
}
