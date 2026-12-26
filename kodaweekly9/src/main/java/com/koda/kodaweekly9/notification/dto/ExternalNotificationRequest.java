package com.koda.kodaweekly9.notification.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record ExternalNotificationRequest(
    @NotBlank 
    String eventId,

    @Email 
    @NotBlank 
    String recipientEmail,

    @NotBlank 
    String recipientRef,

    @NotBlank 
    String template,

    @NotBlank 
    String subject,

    @NotBlank 
    String message
) {}
