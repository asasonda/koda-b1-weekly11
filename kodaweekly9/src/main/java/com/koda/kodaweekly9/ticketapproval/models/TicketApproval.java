package com.koda.kodaweekly9.ticketapproval.models;

import java.time.OffsetDateTime;

import com.koda.kodaweekly9.auth.models.AppUser;
import com.koda.kodaweekly9.ticket.models.Ticket;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Entity
@Table(name = "ticket_approvals")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class TicketApproval {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ticket_id", nullable = false, unique = true)
    private Ticket ticket;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requested_by", nullable = false)
    private AppUser requestedBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "decided_by", nullable =  true)
    private AppUser decidedBy;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private ApprovalStatus status = ApprovalStatus.PENDING;

    @Column(name = "rejection_reason", columnDefinition = "TEXT", nullable = true)
    private String rejectionReason;

    @Column(name = "requested_at", nullable = false)
    private OffsetDateTime requestedAt;

    @Column(name = "decided_at", nullable = true)
    private OffsetDateTime decidedAt;

    @Version
    @Column(name = "version", nullable = false)
    private long version;

    public TicketApproval(Ticket ticket, AppUser requestedBy) {
        this.ticket = ticket;
        this.requestedBy = requestedBy;
        this.status = ApprovalStatus.PENDING;
        this.requestedAt = OffsetDateTime.now();
        this.version = 0;
    }

    public void approve(AppUser decidedBy) {
        this.status = ApprovalStatus.APPROVED;
        this.decidedBy = decidedBy;
        this.decidedAt = OffsetDateTime.now();
        this.rejectionReason = null;
    }

    public void reject(AppUser decidedBy, String rejectionReason) {
        this.status = ApprovalStatus.REJECTED;
        this.decidedBy = decidedBy;
        this.decidedAt = OffsetDateTime.now();
        this.rejectionReason = rejectionReason;
    }
}
