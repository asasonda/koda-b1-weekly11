package com.koda.kodaweekly9.notification.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.koda.kodaweekly9.notification.models.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    Page<Notification> findAllByUser_IdOrderByCreatedAtDesc(
            Long userId,
            Pageable pageable);

    long countByUser_IdAndIsReadFalse(Long userId);

    Optional<Notification> findByIdAndUser_Id(
            Long notificationId,
            Long userId);

    List<Notification> findAllByUser_IdAndIsReadFalse(Long userId);
}
