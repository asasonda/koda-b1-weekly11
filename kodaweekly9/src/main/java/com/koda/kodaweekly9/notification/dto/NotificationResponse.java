package com.koda.kodaweekly9.notification.dto;

import java.time.OffsetDateTime;

import com.koda.kodaweekly9.notification.models.Notification;
import com.koda.kodaweekly9.notification.models.NotificationType;

public record NotificationResponse(
    Long id,
    Long ticketId,
    NotificationType type,
    String title,
    String message,
    boolean isRead,
    OffsetDateTime readAt,
    OffsetDateTime createdAt
) {
    public static NotificationResponse from(Notification notification){
        return new NotificationResponse(
            notification.getId(),
                notification.getTicket() != null
                        ? notification.getTicket().getId()
                        : null,
                notification.getType(),
                notification.getTitle(),
                notification.getMessage(),
                notification.getIsRead(),
                notification.getReadAt(),
                notification.getCreatedAt()
        );
    }
}
