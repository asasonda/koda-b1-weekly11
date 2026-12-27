package com.koda.kodaweekly9.notification.listener;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.koda.kodaweekly9.auth.models.AppUser;
import com.koda.kodaweekly9.auth.repository.AppUserRepository;
import com.koda.kodaweekly9.notification.models.NotificationType;
import com.koda.kodaweekly9.notification.service.NotificationService;
import com.koda.kodaweekly9.ticket.models.Ticket;
import com.koda.kodaweekly9.ticket.repository.TicketRepository;
import com.koda.kodaweekly9.ticketcomment.event.NewPublicReplyEvent;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class NewPublicReplyEventListener {
    private final NotificationService notificationService;
    private final AppUserRepository appUserRepository;
    private final TicketRepository ticketRepository;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleNewPublicReply(NewPublicReplyEvent event) {

        AppUser recipient = appUserRepository.findById(event.recipientId())
                .orElseThrow(() -> new IllegalStateException(
                        "Notification recipient not found"
                ));

        AppUser author = appUserRepository.findById(event.authorId())
                .orElseThrow(() -> new IllegalStateException(
                        "Comment author not found"
                ));

        Ticket ticket = ticketRepository.findById(event.ticketId())
                .orElseThrow(() -> new IllegalStateException(
                        "Ticket not found"
                ));

        notificationService.createNotification(
                recipient,
                ticket,
                NotificationType.NEW_PUBLIC_REPLY,
                "New Public Reply",
                author.getEmail() + " sent a new reply to your ticket."
        );

        log.info(
                "New public reply notification created: ticketId={}, authorId={}, recipientId={}",
                event.ticketId(),
                event.authorId(),
                event.recipientId()
        );
    }
}
