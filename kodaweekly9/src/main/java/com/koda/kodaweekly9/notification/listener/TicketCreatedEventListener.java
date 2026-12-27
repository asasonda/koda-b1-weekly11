package com.koda.kodaweekly9.notification.listener;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.koda.kodaweekly9.auth.models.AppUser;
import com.koda.kodaweekly9.auth.repository.AppUserRepository;
import com.koda.kodaweekly9.notification.models.NotificationType;
import com.koda.kodaweekly9.notification.service.NotificationService;
import com.koda.kodaweekly9.ticket.event.TicketCreatedEvent;
import com.koda.kodaweekly9.ticket.models.Ticket;
import com.koda.kodaweekly9.ticket.repository.TicketRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class TicketCreatedEventListener {
    private final NotificationService notificationService;
    private final AppUserRepository appUserRepository;
    private final TicketRepository ticketRepository;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleTicketCreated(TicketCreatedEvent event) {

        AppUser requester = appUserRepository.findById(event.requesterId())
                .orElseThrow(() -> new IllegalStateException(
                        "Requester not found"
                ));

        Ticket ticket = ticketRepository.findById(event.ticketId())
                .orElseThrow(() -> new IllegalStateException(
                        "Ticket not found"
                ));

        notificationService.createNotification(
                requester,
                ticket,
                NotificationType.TICKET_CREATED,
                "Ticket Created",
                "Your ticket berhasil dibuat."
        );

        log.info(
                "Ticket created notification saved: ticketId={}, requesterId={}",
                event.ticketId(),
                event.requesterId()
        );
    }
}
