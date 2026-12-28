package com.koda.kodaweekly9.notification.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import com.koda.kodaweekly9.auth.models.AppUser;
import com.koda.kodaweekly9.common.dto.PageResponse;
import com.koda.kodaweekly9.notification.dto.NotificationResponse;
import com.koda.kodaweekly9.notification.exception.AccessDeniedException;
import com.koda.kodaweekly9.notification.models.Notification;
import com.koda.kodaweekly9.notification.models.NotificationType;
import com.koda.kodaweekly9.notification.repository.NotificationRepository;
import com.koda.kodaweekly9.ticket.models.Ticket;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class NotificationService {
    private final NotificationRepository notificationRepository;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void createNotification(
        AppUser user,
        Ticket ticket,
        NotificationType type,
        String title,
        String message
    ) {
        Notification notification = new Notification(
                user,
                ticket,
                type,
                title,
                message
        );

        notificationRepository.save(notification);
    }

    public PageResponse<NotificationResponse> getMyNotifications(Pageable pageable) {
        Long userId = getCurrentUserId();

        Page<NotificationResponse> notifications = notificationRepository
                .findAllByUser_IdOrderByCreatedAtDesc(userId, pageable)
                .map(NotificationResponse::from);

        return PageResponse.from(notifications);
    }

    @Transactional(readOnly = true)
    public long getUnreadCount() {
        Long userId = getCurrentUserId();

        return notificationRepository
                .countByUser_IdAndIsReadFalse(userId);
    }

    @Transactional
    public void markAsRead(Long notificationId) {
        Long userId = getCurrentUserId();

        Notification notification = notificationRepository
                .findByIdAndUser_Id(notificationId, userId)
                .orElseThrow(() -> new AccessDeniedException(
                        "Notification not found"
                ));

        notification.markAsRead();
    }

    @Transactional
    public void markAllAsRead() {
        Long userId = getCurrentUserId();

        List<Notification> notifications = notificationRepository
                .findAllByUser_IdAndIsReadFalse(userId);

        notifications.forEach(Notification::markAsRead);
    }

    private Long getCurrentUserId() {
        Authentication authentication = SecurityContextHolder
                .getContext()
                .getAuthentication();

        return Long.valueOf(authentication.getName());
    }
}
