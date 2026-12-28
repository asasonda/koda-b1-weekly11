package com.koda.kodaweekly9.auditlog.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.koda.kodaweekly9.auditlog.dto.AuditLogResponse;
import com.koda.kodaweekly9.auditlog.models.AuditAction;
import com.koda.kodaweekly9.auditlog.models.AuditEntityType;
import com.koda.kodaweekly9.auditlog.service.AuditLogService;
import com.koda.kodaweekly9.common.dto.PageResponse;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;


@RestController
@RequestMapping("/api/v1/admin/audit-logs")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AuditLogController {
    private final AuditLogService service;

    @GetMapping
    public PageResponse<AuditLogResponse> getAll(@PageableDefault(size = 10) Pageable pageable) {
        return service.getAll(pageable);
    }

    @GetMapping("/search")
    public ResponseEntity<PageResponse<AuditLogResponse>> search(
        @RequestParam(required = false) String keyword,
        @RequestParam(required = false) AuditAction action,
        @RequestParam(required = false) AuditEntityType entityType,
        @RequestParam(required = false) Long actorId,
        @RequestParam(required = false) LocalDate startDate,
        @RequestParam(required = false) LocalDate endDate,
        @PageableDefault(size = 10) Pageable pageable
    ) {
        return ResponseEntity.ok(
            service.search(
                keyword,
                action,
                entityType,
                actorId,
                startDate,
                endDate,
                pageable
            )
        );
    }

    @GetMapping("/data")
    public ResponseEntity<List<AuditLogResponse>> findAll() {
        return ResponseEntity.ok(service.findAll());
    }
}
