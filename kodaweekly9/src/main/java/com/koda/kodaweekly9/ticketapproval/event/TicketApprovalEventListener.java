package com.koda.kodaweekly9.ticketapproval.event;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.koda.kodaweekly9.auth.models.AppUser;
import com.koda.kodaweekly9.auth.repository.AppUserRepository;
import com.koda.kodaweekly9.notification.models.NotificationType;
import com.koda.kodaweekly9.notification.service.NotificationService;
import com.koda.kodaweekly9.ticket.models.Ticket;
import com.koda.kodaweekly9.ticket.repository.TicketRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
@RequiredArgsConstructor
public class TicketApprovalEventListener {
    private final NotificationService notificationService;
    private final AppUserRepository appUserRepository;
    private final TicketRepository ticketRepository;
    
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleTicketApproval(TicketApprovalEvent event){
        AppUser requester = appUserRepository.findById(event.requestedBy())
                .orElseThrow(() -> new IllegalStateException(
                        "Requester not found"
                ));

        Ticket ticket = ticketRepository.findById(event.ticketId())
                .orElseThrow(() -> new IllegalStateException(
                        "Ticket not found"
                ));

        boolean approved = "APPROVED".equals(event.status());

        String title = approved
                ? "Ticket Approval Approved"
                : "Ticket Approval Rejected";

        String message = approved
                ? "Your ticket approval request has been approved."
                : "Your ticket approval request has been rejected.";

        NotificationType type = approved
                ? NotificationType.APPROVAL_APPROVED
                : NotificationType.APPROVAL_REJECTED;

        notificationService.createNotification(
                requester,
                ticket,
                type,
                title,
                message
        );

        log.info(
                "Approval notification created: ticketId={}, requesterId={}, status={}",
                event.ticketId(),
                event.requestedBy(),
                event.status()
        );
    }
}
