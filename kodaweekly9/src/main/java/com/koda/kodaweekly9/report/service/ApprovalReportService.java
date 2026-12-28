package com.koda.kodaweekly9.report.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.koda.kodaweekly9.common.dto.PageResponse;
import com.koda.kodaweekly9.report.dto.ApprovalReportRow;
import com.koda.kodaweekly9.report.repository.ApprovalReportRepository;
import com.koda.kodaweekly9.ticketapproval.models.TicketApproval;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ApprovalReportService {
    private static final int MAX_REPORT_ROWS = 10_000;

    private final ApprovalReportRepository approvalReportRepository;

    public PageResponse<ApprovalReportRow> findAll(Pageable pageable) {
        Page<ApprovalReportRow> page =
            approvalReportRepository.findAllByOrderByIdAsc(pageable)
                .map(ApprovalReportRow::from);

        return PageResponse.from(page);
    }

    public List<ApprovalReportRow> findAllForExport() {
        List<TicketApproval> approvals =
            approvalReportRepository.findAllByOrderByIdAsc(
                PageRequest.of(0, MAX_REPORT_ROWS + 1)
            ).getContent();

        if (approvals.size() > MAX_REPORT_ROWS) {
            throw new ResponseStatusException(
                HttpStatus.valueOf(422),
                "Laporan melebihi batas maksimum ekspor sebesar " + MAX_REPORT_ROWS + " rows"
            );
        }

        return approvals.stream()
            .map(ApprovalReportRow::from)
            .toList();
    }
}
