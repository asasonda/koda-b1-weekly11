package com.koda.kodaweekly9.auditlog.service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.koda.kodaweekly9.auditlog.dto.AuditLogResponse;
import com.koda.kodaweekly9.auditlog.models.AuditAction;
import com.koda.kodaweekly9.auditlog.models.AuditEntityType;
import com.koda.kodaweekly9.auditlog.models.AuditLog;
import com.koda.kodaweekly9.auditlog.repository.AuditLogRepository;
import com.koda.kodaweekly9.auth.models.AppUser;
import com.koda.kodaweekly9.common.dto.PageResponse;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuditLogService {
    private final AuditLogRepository repository;

    @Transactional
    public void record(
        AppUser actor,
        AuditAction action,
        AuditEntityType entityType,
        String entityId
    ){
        AuditLog auditLog = new AuditLog(
            actor, 
            action, 
            entityType, 
            entityId
        );

        repository.save(auditLog);
    }

    @Transactional(readOnly = true)
    public  PageResponse<AuditLogResponse> getAll(Pageable pageable){
        Page<AuditLogResponse> auditLogs = repository.findAllByOrderByCreatedAtDesc(pageable)
            .map(AuditLogResponse::from);
        
        return PageResponse.from(auditLogs);
    }

    @Transactional(readOnly = true)
    public PageResponse<AuditLogResponse> search(
        String keyword,
        AuditAction action,
        AuditEntityType entityType,
        Long actorId,
        LocalDate startDate,
        LocalDate endDate,
        Pageable pageable
    ) {
        if (startDate != null && endDate != null
            && startDate.isAfter(endDate)) {
            throw new IllegalArgumentException(
                "Start date cannot be after end date"
            );
        }

        ZoneId zone = ZoneId.systemDefault();

        var startDateTime = startDate != null
            ? startDate.atStartOfDay(zone).toOffsetDateTime()
            : null;

        var endDateTime = endDate != null
            ? endDate.atTime(LocalTime.MAX)
                .atZone(zone)
                .toOffsetDateTime()
            : null;

        String searchKeyword = keyword == null || keyword.isBlank()
            ? ""
            : keyword.trim();

        Page<AuditLog> auditLogs = repository.searchAuditLogs(
            searchKeyword,
            action,
            entityType,
            actorId,
            startDateTime,
            endDateTime,
            pageable
        );

        return PageResponse.from(
            auditLogs.map(AuditLogResponse::from)
        );
    }

    @Transactional(readOnly = true)
    public List<AuditLogResponse> findAll(){
        return repository.findTop10ByOrderByCreatedAtDesc()
            .stream().map(AuditLogResponse::from).toList();
    }
}
