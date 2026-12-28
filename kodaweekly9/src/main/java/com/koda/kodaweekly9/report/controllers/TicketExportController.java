package com.koda.kodaweekly9.report.controllers;

import java.nio.charset.StandardCharsets;
import java.util.Map;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.data.domain.Sort;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.koda.kodaweekly9.report.service.TicketReportService;
import com.koda.kodaweekly9.report.writer.TicketCsvWriter;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/admin/reports/tickets")
@ConditionalOnProperty(prefix = "kodaweekly9.export", name = "enabled", havingValue = "true", matchIfMissing = false)
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class TicketExportController {
    private final TicketReportService ticketReportService;
    private final TicketCsvWriter ticketCsvWriter;

    @GetMapping("/status")
    public Map<String, Boolean> status() {

        return Map.of("enable", true);
    }

    @GetMapping
    public ResponseEntity<?> findAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                ticketReportService.findAll(
                        PageRequest.of(page, size, Sort.by("id").ascending())));
    }

    @GetMapping(value = "/csv", produces = "text/csv")
    public ResponseEntity<byte[]> exportCsv() {
        var rows = ticketReportService.findAllForExport();
        byte[] fileBytes = ticketCsvWriter.write(rows);

        MediaType csvMediaType = new MediaType(
                "text", "csv", StandardCharsets.UTF_8);

        String contentDisposition = ContentDisposition
                .attachment()
                .filename("ticket-report.csv")
                .build()
                .toString();

        return ResponseEntity.ok()
                .contentType(csvMediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, contentDisposition)
                .cacheControl(CacheControl.noStore())
                .contentLength(fileBytes.length)
                .body(fileBytes);
    }
}
