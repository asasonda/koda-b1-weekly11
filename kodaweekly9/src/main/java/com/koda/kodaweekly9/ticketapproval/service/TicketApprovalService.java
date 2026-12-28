package com.koda.kodaweekly9.ticketapproval.service;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.koda.kodaweekly9.auditlog.models.AuditAction;
import com.koda.kodaweekly9.auditlog.models.AuditEntityType;
import com.koda.kodaweekly9.auditlog.service.AuditLogService;
import com.koda.kodaweekly9.auth.models.AppUser;
import com.koda.kodaweekly9.auth.repository.AppUserRepository;
import com.koda.kodaweekly9.supportteammember.repository.SupportTeamMemberRepository;
import com.koda.kodaweekly9.ticket.exception.InvalidRequestException;
import com.koda.kodaweekly9.ticket.repository.TicketRepository;
import com.koda.kodaweekly9.ticketapproval.event.TicketApprovalEvent;
import com.koda.kodaweekly9.ticketapproval.models.ApprovalStatus;
import com.koda.kodaweekly9.ticketapproval.models.TicketApproval;
import com.koda.kodaweekly9.ticketapproval.repository.TicketApprovalRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TicketApprovalService {
    private final TicketApprovalRepository approvalRepository;
    private final TicketRepository ticketRepository;
    private final AppUserRepository userRepository;
    private final SupportTeamMemberRepository memberRepository;
    private final ApplicationEventPublisher eventPublisher;

    private final AuditLogService auditLogService;

    @Transactional
    public void approve(Long ticketId) {
        var supervisorId = getCurrentUserId();

        var supervisor = userRepository.findById(supervisorId)
            .orElseThrow(() -> new InvalidRequestException(
                    "Supervisor tidak ditemukan"
            ));

        validateSupervisor(supervisor);

        var ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new InvalidRequestException(
                        "Ticket tidak ditemukan"
                ));

        validateTeamMembership(
                ticket.getSupportTeam().getId(),
                supervisorId
        );

        TicketApproval approval = getApproval(ticketId);

        if (approval.getStatus() != ApprovalStatus.PENDING) {
            throw new InvalidRequestException(
                    "Hanya approval PENDING yang dapat disetujui"
            );
        }

        if (approval.getRequestedBy().getId() == supervisorId) {
            throw new InvalidRequestException(
                    "Supervisor tidak dapat menyetujui approval miliknya sendiri"
            );
        }

        approval.approve(supervisor);
        approvalRepository.save(approval);

        eventPublisher.publishEvent(
             new TicketApprovalEvent(
                ticketId, 
                approval.getRequestedBy().getId(), 
                supervisor.getId(), 
                approval.getStatus().name())
        );

        auditLogService.record(
                supervisor, 
                AuditAction.APPROVAL_APPROVED, 
                AuditEntityType.TICKET_APPROVAL, 
                String.valueOf(ticketId)
        );
    }

    @Transactional
    public void reject(Long ticketId, String rejectionReason) {
        var supervisorId = getCurrentUserId();

        var supervisor = userRepository.findById(supervisorId)
                .orElseThrow(() -> new InvalidRequestException(
                        "Supervisor tidak ditemukan"
                ));

        validateSupervisor(supervisor);

        var ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new InvalidRequestException(
                        "Ticket tidak ditemukan"
                ));

        validateTeamMembership(
                ticket.getSupportTeam().getId(),
                supervisorId
        );

        TicketApproval approval = getApproval(ticketId);

        if (approval.getStatus() != ApprovalStatus.PENDING) {
            throw new InvalidRequestException(
                    "Hanya approval PENDING yang dapat ditolak"
            );
        }

        if (rejectionReason == null || rejectionReason.isBlank()) {
            throw new InvalidRequestException(
                    "Alasan penolakan wajib diisi"
            );
        }

        approval.reject(supervisor, rejectionReason.trim());
        approvalRepository.save(approval);

        eventPublisher.publishEvent(
             new TicketApprovalEvent(
                ticketId, 
                approval.getRequestedBy().getId(), 
                supervisor.getId(), 
                approval.getStatus().name())
        );

        auditLogService.record(
                supervisor, 
                AuditAction.APPROVAL_REJECTED, 
                AuditEntityType.TICKET_APPROVAL, 
                String.valueOf(ticketId));
    }

    private Long getCurrentUserId() {
        return Long.valueOf(
                SecurityContextHolder.getContext()
                        .getAuthentication()
                        .getName()
        );
    }

    private void validateSupervisor(AppUser supervisor) {
        if (!Boolean.TRUE.equals(supervisor.getIsActive())
                || !supervisor.roleName().contains("SUPERVISOR")) {
            throw new InvalidRequestException(
                    "Hanya Supervisor aktif yang dapat memproses approval"
            );
        }
    }

    private void validateTeamMembership(Long supportTeamId, Long supervisorId) {
        boolean isMember = memberRepository
                .existsBySupportTeam_IdAndUser_IdAndMemberRoleAndIsActiveTrue(
                        supportTeamId,
                        supervisorId,
                        "SUPERVISOR"
                );

        if (!isMember) {
            throw new InvalidRequestException(
                    "Anda bukan Supervisor aktif dari Support Team ticket ini"
            );
        }
    }

    private TicketApproval getApproval(Long ticketId) {
        return approvalRepository.findByTicket_Id(ticketId)
                .orElseThrow(() -> new InvalidRequestException(
                        "Ticket approval tidak ditemukan"
                ));
    }
}
