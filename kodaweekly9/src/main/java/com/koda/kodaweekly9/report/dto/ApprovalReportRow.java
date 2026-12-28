package com.koda.kodaweekly9.report.dto;

import java.time.OffsetDateTime;

import com.koda.kodaweekly9.ticketapproval.models.ApprovalStatus;
import com.koda.kodaweekly9.ticketapproval.models.TicketApproval;

public record ApprovalReportRow(
    String ticketNumber,
    String requester,
    ApprovalStatus approvalStatus,
    OffsetDateTime requestedAt,
    String decidedBy,
    OffsetDateTime decidedAt,
    String rejectionReason
) {
    public static ApprovalReportRow from(TicketApproval approval) {
        return new ApprovalReportRow(
            approval.getTicket().getTicketNumber(),
            approval.getRequestedBy().getFullName(),
            approval.getStatus(),
            approval.getRequestedAt(),
            approval.getDecidedBy() != null
                ? approval.getDecidedBy().getFullName()
                : null,
            approval.getDecidedAt(),
            approval.getRejectionReason()
        );
    }
}
