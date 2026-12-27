package com.koda.kodaweekly9.ticketapproval.dto;

import jakarta.validation.constraints.NotBlank;

public record RejectTicketApprovalRequest(
    @NotBlank(message = "Alasan penolakan wajib diisi")
    String rejectionReason
) {}
