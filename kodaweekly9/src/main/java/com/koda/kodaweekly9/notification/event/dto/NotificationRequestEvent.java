package com.koda.kodaweekly9.notification.event.dto;

public record NotificationRequestEvent (
    String eventId,
    String recipientEmail,
    String recipientRef,
    String template,
    String subject,
    String message
) {}
