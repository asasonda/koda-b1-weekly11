package com.koda.kodaweekly9.notification.worker;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import com.koda.kodaweekly9.notification.client.ExternalNotificationClient;
import com.koda.kodaweekly9.notification.dto.ExternalNotificationRequest;
import com.koda.kodaweekly9.notification.exception.NotificationException;
import com.koda.kodaweekly9.notification.models.NotificationStatus;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class NotificationWorker {
    private final ExternalNotificationClient client;

    @Async("notificationExecutor")
    public void send(ExternalNotificationRequest request) {
        String eventId = request.eventId();
        log.info(
                "WORKER: start event={} thread={}",
                eventId,
                Thread.currentThread().getName()
        );
        try {
            NotificationStatus result = deliver(request);
            log.info(
                "WORKER: done event={} status={}",
                eventId,
                result
            );

        } catch (RuntimeException e) {
            log.error(
                "WORKER: failed event={} type={}",
                eventId,
                e.getClass().getSimpleName()
            );
        }
    }

    private NotificationStatus deliver(ExternalNotificationRequest request) {
        try {
            var response = client.send(request);
            log.info(
                    "POST event={} status={}",
                    request.eventId(),
                    response.status()
            );

        } catch (NotificationException e) {
            log.warn(
                    "POST event={} http={}",
                    request.eventId(),
                    e.getStatus().value()
            );

            return switch (e.getStatus()) {
                case BAD_REQUEST, CONFLICT -> NotificationStatus.REJECTED;
                default -> NotificationStatus.UNKNOWN;
            };
        }

        try {
            var response = client.getStatus(request.eventId());
            return switch (response.status().toUpperCase()) {
                case "SENT" -> NotificationStatus.SENT;
                default -> NotificationStatus.UNKNOWN;
            };

        } catch (NotificationException e) {

            log.warn(
                    "GET event={} http={}",
                    request.eventId(),
                    e.getStatus().value()
            );

            return NotificationStatus.UNKNOWN;
        }
    }
}
