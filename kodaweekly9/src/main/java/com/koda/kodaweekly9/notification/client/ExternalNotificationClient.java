package com.koda.kodaweekly9.notification.client;

import java.io.IOException;
import java.net.SocketTimeoutException;
import java.net.http.HttpTimeoutException;
import java.util.Objects;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.ClientHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import com.koda.kodaweekly9.notification.dto.ExternalNotificationRequest;
import com.koda.kodaweekly9.notification.dto.ExternalNotificationResponse;
import com.koda.kodaweekly9.notification.dto.ExternalNotificationStatusResponse;
import com.koda.kodaweekly9.notification.exception.NotificationException;

import io.github.resilience4j.retry.Retry;
import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
public class ExternalNotificationClient {
    private final RestClient restClient;
    private final Retry retry;

    public ExternalNotificationClient(
        @Qualifier("notificationRestClient") RestClient restClient,
        @Qualifier("notificationStatusRetry") Retry retry
    ) {
        this.restClient = restClient;
        this.retry = retry;
    }

    private void reject(HttpRequest req, ClientHttpResponse res) throws IOException {
        throw switch (res.getStatusCode().value()) {
            case 400 -> new NotificationException(HttpStatus.BAD_REQUEST, "Permintaan notifikasi ditolak");
            case 401, 403 -> new NotificationException(HttpStatus.BAD_GATEWAY, "Autentikasi layanan notifikasi gagal");
            case 404 -> new NotificationException(HttpStatus.NOT_FOUND, "Notifikasi tidak ditemukan");
            case 409 -> new NotificationException(HttpStatus.CONFLICT, "eventId sudah digunakan untuk isi berbeda");
            case 500, 502, 503, 504 -> new NotificationException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Layanan notifikasi belum tersedia"
            );
            default -> new NotificationException(HttpStatus.BAD_GATEWAY, "Response penyedia tidak sesuai kontrak");
        };
    }

    private NotificationException translate(RestClientException e) {
        var cause = e.getMostSpecificCause();
        if (cause instanceof HttpTimeoutException || cause instanceof SocketTimeoutException) {
            return new NotificationException(HttpStatus.GATEWAY_TIMEOUT, "Waktu tunggu layanan notifikasi habis");
        }
        return new NotificationException(HttpStatus.BAD_GATEWAY, "Gagal mengakses atau membaca response penyedia");
    }

    private ExternalNotificationStatusResponse getOnce(String eventId) {
        log.info("Panggil external notification API, eventId={}", eventId);
        try {
            var result = restClient.get()
                    .uri("/notifications/{eventId}", eventId)
                    .retrieve()
                    .onStatus(s -> s.value() != 200, this::reject)
                    .body(ExternalNotificationStatusResponse.class);

            if (result == null
                    || !eventId.equals(result.eventId())
                    || result.status() == null
                    || result.status().isBlank()) {
                throw new NotificationException(HttpStatus.BAD_GATEWAY, "Data status notifikasi tidak valid");
            }
            return result;
        } catch (RestClientException e) {
            throw translate(e);
        }
    }

    public ExternalNotificationStatusResponse getStatus(String eventId) {
        Objects.requireNonNull(eventId, "eventId must not be null");
        log.info("Mengecek status external notification, eventId={}", eventId);
        return retry.executeSupplier(() -> getOnce(eventId));
    }

    public ExternalNotificationResponse send(ExternalNotificationRequest body) {
        Objects.requireNonNull(body, "body must not be null");
        log.info(
                "Mengirim external notification, eventId={}, template={}",
                body.eventId(),
                body.template()
        );

        try {
            var response = restClient.post()
                    .uri("/notifications")
                    .contentType(MediaType.APPLICATION_JSON)
                    .header("Idempotency-Key", body.eventId())
                    .body(body)
                    .retrieve()
                    .onStatus(
                            s -> s.value() != 200 && s.value() != 202,
                            this::reject
                    )
                    .body(ExternalNotificationResponse.class);

            if (response == null
                    || !body.eventId().equals(response.eventId())
                    || response.status() == null
                    || response.status().isBlank()) {
                throw new NotificationException(
                        HttpStatus.BAD_GATEWAY,
                        "Response pengiriman notifikasi tidak valid"
                );
            }

            log.info(
                    "External notification diterima provider, eventId={}, status={}",
                    response.eventId(),
                    response.status()
            );

            return response;

        } catch (RestClientException e) {
            throw translate(e);
        }
    }
}
