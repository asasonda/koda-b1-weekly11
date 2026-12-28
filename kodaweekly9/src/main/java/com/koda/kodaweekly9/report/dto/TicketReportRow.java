package com.koda.kodaweekly9.report.dto;

import java.time.OffsetDateTime;

import com.koda.kodaweekly9.ticket.models.Ticket;
import com.koda.kodaweekly9.ticket.models.TicketPriority;
import com.koda.kodaweekly9.ticket.models.TicketStatus;

public record TicketReportRow(
    String ticketNumber,
    String title,
    String category,
    TicketPriority priority,
    TicketStatus status,
    String team,
    String assignee,
    OffsetDateTime createdAt,
    OffsetDateTime resolvedAt,
    OffsetDateTime closedAt
) {
    public static TicketReportRow from(Ticket ticket) {
        return new TicketReportRow(
            ticket.getTicketNumber(),
            ticket.getTitle(),
            ticket.getCategory().getName(),
            ticket.getPriority(),
            ticket.getStatus(),
            ticket.getSupportTeam().getName(),
            ticket.getAssignee() != null
                ? ticket.getAssignee().getFullName()
                : "Unassigned",
            ticket.getCreatedAt(),
            ticket.getResolvedAt(),
            ticket.getClosedAt()
        );
    }
}
