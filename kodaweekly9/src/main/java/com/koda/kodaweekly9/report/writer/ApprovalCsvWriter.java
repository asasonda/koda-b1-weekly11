package com.koda.kodaweekly9.report.writer;

import java.io.IOException;
import java.io.StringWriter;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.springframework.stereotype.Component;

import com.koda.kodaweekly9.report.dto.ApprovalReportRow;

@Component
public class ApprovalCsvWriter {
    private static final CSVFormat FORMAT = CSVFormat.RFC4180.builder()
            .setHeader(
                    "ticket_number",
                    "requester",
                    "approval_status",
                    "requested",
                    "decided_by",
                    "decided_at",
                    "rejection_reason")
            .setSkipHeaderRecord(false)
            .get();

    public byte[] write(List<ApprovalReportRow> rows) {
        StringWriter output = new StringWriter();

        try (CSVPrinter printer = new CSVPrinter(output, FORMAT)) {
            for (ApprovalReportRow row : rows) {
                printer.printRecord(
                        CsvTextSafety.sanitize(row.ticketNumber()),
                        CsvTextSafety.sanitize(row.requester()),
                        row.approvalStatus(),
                        row.requestedAt(),
                        CsvTextSafety.sanitize(row.decidedBy()),
                        row.decidedAt(),
                        CsvTextSafety.sanitize(row.rejectionReason()));
            }

            printer.flush();

        } catch (IOException e) {
            throw new UncheckedIOException(
                    "Unable to generate approval report CSV", e);
        }

        return output.toString().getBytes(StandardCharsets.UTF_8);
    }
}
