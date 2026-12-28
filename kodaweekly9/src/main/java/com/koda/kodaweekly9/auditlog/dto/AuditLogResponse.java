package com.koda.kodaweekly9.auditlog.dto;

import java.time.OffsetDateTime;

import com.koda.kodaweekly9.auditlog.models.AuditAction;
import com.koda.kodaweekly9.auditlog.models.AuditEntityType;
import com.koda.kodaweekly9.auditlog.models.AuditLog;

public record AuditLogResponse(
    Long id,
    Long actorId,
    String actorName,
    AuditAction action,
    AuditEntityType entityType,
    String entityId,
    OffsetDateTime createdAt
) {
    public static AuditLogResponse from(AuditLog auditLog){
        return new AuditLogResponse(
            auditLog.getId(), 
            auditLog.getActor() != null ? auditLog.getActor().getId() : null, 
            auditLog.getActor() != null ? auditLog.getActor().getFullName() : null, 
            auditLog.getAction(), 
            auditLog.getEntityType(), 
            auditLog.getEntityId(), 
            auditLog.getCreatedAt()
        );
    }
}
