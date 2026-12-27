package com.koda.kodaweekly9.notification.listener;

import java.util.UUID;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.koda.kodaweekly9.auth.models.AppUser;
import com.koda.kodaweekly9.auth.repository.AppUserRepository;
import com.koda.kodaweekly9.notification.dto.ExternalNotificationRequest;
import com.koda.kodaweekly9.notification.models.NotificationType;
import com.koda.kodaweekly9.notification.service.NotificationService;
import com.koda.kodaweekly9.notification.worker.NotificationWorker;
import com.koda.kodaweekly9.ticket.event.TicketStatusChangedEvent;
import com.koda.kodaweekly9.ticket.models.Ticket;
import com.koda.kodaweekly9.ticket.repository.TicketRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class TicketStatusChangedEventListener {
    private final NotificationService notificationService;
    private final AppUserRepository appUserRepository;
    private final TicketRepository ticketRepository;

    private final NotificationWorker notificationWorker;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleTicketStatusChanged(TicketStatusChangedEvent event) {

        AppUser requester = appUserRepository.findById(event.requesterId())
                .orElseThrow(() -> new IllegalStateException("Requester not found"));

        Ticket ticket = ticketRepository.findById(event.ticketId())
                .orElseThrow(() -> new IllegalStateException("Ticket not found"));

        NotificationType type;
        String title;
        String message;

        if ("RESOLVED".equals(event.newStatus())) {
            type = NotificationType.TICKET_RESOLVED;
            title = "Ticket Resolved";
            message = "Your ticket has been resolved.";
        } 
        else if ("OPEN".equals(event.newStatus())
                && "RESOLVED".equals(event.oldStatus())) {
            type = NotificationType.TICKET_REOPENED;
            title = "Ticket Reopened";
            message = "Your ticket has been reopened.";
        } 
        else {
            type = NotificationType.TICKET_STATUS_CHANGED;
            title = "Ticket Status Changed";
            message = "Your ticket status changed from "
                    + event.oldStatus() + " to " + event.newStatus() + ".";
        }

        notificationService.createNotification(
                requester,
                ticket,
                type,
                title,
                message
        );

        if ("RESOLVED".equals(event.newStatus())) {

            if (requester.getEmail() != null && !requester.getEmail().isBlank()) {
                ExternalNotificationRequest request = toRequest(event, requester);

                notificationWorker.send(request);
            } else {
                log.warn(
                        "External notification skipped: requester has no email, ticketId={}, requesterId={}",
                        event.ticketId(),
                        event.requesterId()
                );
            }
        }

        log.info(
                "Ticket status notification created. ticketId={}, oldStatus={}, newStatus={}",
                event.ticketId(),
                event.oldStatus(),
                event.newStatus()
        );
    }

    private ExternalNotificationRequest toRequest(
            TicketStatusChangedEvent event,
            AppUser requester
    ) {
        return new ExternalNotificationRequest(
                "TICKET-" + event.ticketId() + "-RESOLVED-" + UUID.randomUUID(),
                requester.getEmail(),
                String.valueOf(requester.getId()),
                "TICKET_RESOLVED",
                "Your ticket has been resolved",
                "Your ticket has been resolved."
        );
    }
}
