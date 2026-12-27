package com.koda.kodaweekly9.notification.listener;

import java.util.List;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.koda.kodaweekly9.auth.models.AppUser;
import com.koda.kodaweekly9.notification.models.NotificationType;
import com.koda.kodaweekly9.notification.service.NotificationService;
import com.koda.kodaweekly9.supportteammember.repository.SupportTeamMemberRepository;
import com.koda.kodaweekly9.ticket.models.Ticket;
import com.koda.kodaweekly9.ticket.repository.TicketRepository;
import com.koda.kodaweekly9.ticketapproval.event.ApprovalRequestedEvent;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class ApprovalRequestedEventListener {
    private final NotificationService notificationService;
    private final SupportTeamMemberRepository memberRepository;
    private final TicketRepository ticketRepository;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleApprovalRequested(ApprovalRequestedEvent event) {

        Ticket ticket = ticketRepository.findById(event.ticketId())
                .orElseThrow(() -> new IllegalStateException(
                        "Ticket not found"
                ));

        List<AppUser> supervisors =
                memberRepository.findActiveSupervisorsBySupportTeamId(
                        event.supportTeamId()
                );

        for (AppUser supervisor : supervisors) {
            notificationService.createNotification(
                    supervisor,
                    ticket,
                    NotificationType.APPROVAL_REQUESTED,
                    "Approval Requested",
                    "A new ticket requires your approval."
            );
        }

        log.info(
                "Approval requested notifications created: ticketId={}, supervisorCount={}",
                event.ticketId(),
                supervisors.size()
        );
    }
}
