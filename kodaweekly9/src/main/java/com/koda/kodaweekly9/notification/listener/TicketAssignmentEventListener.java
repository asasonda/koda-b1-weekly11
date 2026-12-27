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
import com.koda.kodaweekly9.ticket.event.TicketAssignmentEvent;
import com.koda.kodaweekly9.ticket.models.Ticket;
import com.koda.kodaweekly9.ticket.repository.TicketRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class TicketAssignmentEventListener {
    private final NotificationService notificationService;
    private final AppUserRepository appUserRepository;
    private final TicketRepository ticketRepository;

    private final NotificationWorker notificationWorker;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleTicketAssignment(TicketAssignmentEvent event) {

        AppUser assignee = appUserRepository.findById(event.assigneeId())
                .orElseThrow(() -> new IllegalStateException(
                        "Assignee not found"
                ));

        Ticket ticket = ticketRepository.findById(event.ticketId())
                .orElseThrow(() -> new IllegalStateException(
                        "Ticket not found"
                ));

        NotificationType type = event.reassigned()
                ? NotificationType.TICKET_REASSIGNED
                : NotificationType.TICKET_ASSIGNED;

        String title = event.reassigned()
                ? "Ticket Reassigned"
                : "New Ticket Assigned";

        String message = event.reassigned()
                ? "A ticket has been reassigned to you."
                : "A new ticket has been assigned to you.";

        notificationService.createNotification(
                assignee,
                ticket,
                type,
                title,
                message
        );

        if (assignee.getEmail() != null && !assignee.getEmail().isBlank()) {
            ExternalNotificationRequest request = toRequest(event, assignee);
            notificationWorker.send(request);
        } 
        else {
            log.warn(
                    "External notification skipped: assignee has no email, ticketId={}, assigneeId={}",
                    event.ticketId(),
                    event.assigneeId()
            );
        }

        log.info(
                "Ticket assignment notification created: ticketId={}, assigneeId={}, reassigned={}",
                event.ticketId(),
                event.assigneeId(),
                event.reassigned()
        );
    }

    private ExternalNotificationRequest toRequest(
            TicketAssignmentEvent event,
            AppUser assignee
    ) {
        String eventType = event.reassigned()
                ? "TICKET_REASSIGNED"
                : "TICKET_ASSIGNED";

        String subject = event.reassigned()
                ? "Your ticket assignment has changed"
                : "You have a new ticket assignment";

        String message = event.reassigned()
                ? "A ticket has been reassigned to you."
                : "A new ticket has been assigned to you.";

        return new ExternalNotificationRequest(
                "TICKET-" + event.ticketId() + "-" + UUID.randomUUID(),
                assignee.getEmail(),
                String.valueOf(assignee.getId()),
                eventType,
                subject,
                message
        );
    }
}
