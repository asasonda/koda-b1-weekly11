package com.koda.kodaweekly9.auditlog.repository;

import java.time.OffsetDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.koda.kodaweekly9.auditlog.models.AuditAction;
import com.koda.kodaweekly9.auditlog.models.AuditEntityType;
import com.koda.kodaweekly9.auditlog.models.AuditLog;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    Page<AuditLog> findAllByOrderByCreatedAtDesc(Pageable pageable);

    List<AuditLog> findTop10ByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = "actor")
    @Query(
        value = """
            SELECT a FROM AuditLog a
            LEFT JOIN a.actor actor
            WHERE (
                :keyword = ''
                OR LOWER(COALESCE(actor.fullName, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(COALESCE(a.entityId, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
            )
            AND (:action IS NULL OR a.action = :action)
            AND (:entityType IS NULL OR a.entityType = :entityType)
            AND (:actorId IS NULL OR actor.id = :actorId)
            AND a.createdAt >= COALESCE(:startDate, a.createdAt)
            AND a.createdAt <= COALESCE(:endDate, a.createdAt)
            ORDER BY a.createdAt DESC
            """,
        countQuery = """
            SELECT COUNT(a) FROM AuditLog a
            LEFT JOIN a.actor actor
            WHERE (
                :keyword = ''
                OR LOWER(COALESCE(actor.fullName, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(COALESCE(a.entityId, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
            )
            AND (:action IS NULL OR a.action = :action)
            AND (:entityType IS NULL OR a.entityType = :entityType)
            AND (:actorId IS NULL OR actor.id = :actorId)
            AND a.createdAt >= COALESCE(:startDate, a.createdAt)
            AND a.createdAt <= COALESCE(:endDate, a.createdAt)
            """
    )
    Page<AuditLog> searchAuditLogs(
        @Param("keyword") String keyword,
        @Param("action") AuditAction action,
        @Param("entityType") AuditEntityType entityType,
        @Param("actorId") Long actorId,
        @Param("startDate") OffsetDateTime startDate,
        @Param("endDate") OffsetDateTime endDate,
        Pageable pageable
    );
}
