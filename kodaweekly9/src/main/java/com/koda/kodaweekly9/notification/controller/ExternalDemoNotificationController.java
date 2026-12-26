package com.koda.kodaweekly9.notification.controller;

import org.springframework.context.annotation.Profile;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.koda.kodaweekly9.notification.client.ExternalNotificationClient;
import com.koda.kodaweekly9.notification.dto.ExternalNotificationRequest;
import com.koda.kodaweekly9.notification.dto.ExternalNotificationStatusResponse;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import lombok.RequiredArgsConstructor;

@Profile("dev")
@RestController
@RequestMapping("/api/v1/demo/notifications")
@RequiredArgsConstructor
@Validated
public class ExternalDemoNotificationController {
    private final ExternalNotificationClient client;

    @GetMapping("/{eventId}")
    public ExternalNotificationStatusResponse status(
            @PathVariable("eventId") @Pattern(regexp = "EVT-[A-Z0-9]{1,48}") String eventId) {
        return client.getStatus(eventId);
    }

    @PostMapping
    public ResponseEntity<Void> send(
            @Valid @RequestBody ExternalNotificationRequest body) {
        client.send(body);
        return ResponseEntity.accepted().build();
    }
}
