package com.koda.kodaweekly9.report.writer;

import java.io.IOException;
import java.io.StringWriter;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.springframework.stereotype.Component;

import com.koda.kodaweekly9.report.dto.TicketReportRow;

@Component
public class TicketCsvWriter {
    private static final CSVFormat FORMAT = CSVFormat.RFC4180.builder()
            .setHeader(
                    "ticket_number",
                    "title",
                    "category",
                    "priority",
                    "ticket_status",
                    "team",
                    "assignee",
                    "created",
                    "resolved",
                    "closed")
            .setSkipHeaderRecord(false)
            .get();

    public byte[] write(List<TicketReportRow> rows) {
        StringWriter output = new StringWriter();

        try (CSVPrinter printer = new CSVPrinter(output, FORMAT)) {
            for (TicketReportRow row : rows) {
                printer.printRecord(
                        CsvTextSafety.sanitize(row.ticketNumber()),
                        CsvTextSafety.sanitize(row.title()),
                        CsvTextSafety.sanitize(row.category()),
                        row.priority(),
                        row.status(),
                        CsvTextSafety.sanitize(row.team()),
                        CsvTextSafety.sanitize(row.assignee()),
                        row.createdAt(),
                        row.resolvedAt(),
                        row.closedAt());
            }

            printer.flush();

        } catch (IOException e) {
            throw new UncheckedIOException(
                    "Unable to generate ticket report CSV", e);
        }

        return output.toString().getBytes(StandardCharsets.UTF_8);
    }
}
