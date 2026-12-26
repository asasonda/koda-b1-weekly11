package com.koda.kodaweekly9.notification.dto;

public record ExternalNotificationStatusResponse(
    String eventId,
    String status
) {}
