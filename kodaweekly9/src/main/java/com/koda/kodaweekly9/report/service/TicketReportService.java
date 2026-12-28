package com.koda.kodaweekly9.report.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.koda.kodaweekly9.common.dto.PageResponse;
import com.koda.kodaweekly9.report.dto.TicketReportRow;
import com.koda.kodaweekly9.report.repository.TicketReportRepository;
import com.koda.kodaweekly9.ticket.models.Ticket;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TicketReportService {
    private static final int MAX_REPORT_ROWS = 10_000;

    private final TicketReportRepository ticketReportRepository;

    public PageResponse<TicketReportRow> findAll(Pageable pageable) {
        Page<TicketReportRow> page =
            ticketReportRepository.findAllByOrderByIdAsc(pageable)
                .map(TicketReportRow::from);

        return PageResponse.from(page);
    }

    public List<TicketReportRow> findAllForExport() {
        List<Ticket> tickets = ticketReportRepository.findAllByOrderByIdAsc(
            PageRequest.of(0, MAX_REPORT_ROWS + 1)
        ).getContent();

        if (tickets.size() > MAX_REPORT_ROWS) {
            throw new ResponseStatusException(
                HttpStatus.valueOf(422),
                "Laporan melebihi batas maksimum ekspor sebesar " + MAX_REPORT_ROWS + " rows"
            );
        }

        return tickets.stream()
            .map(TicketReportRow::from)
            .toList();
    }
}
