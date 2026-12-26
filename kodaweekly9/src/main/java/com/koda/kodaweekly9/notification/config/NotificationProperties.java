package com.koda.kodaweekly9.notification.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "kodaweekly9.notification.external")
public record NotificationProperties(
    String baseUrl,
    String apiKey,
    int connectionTimeoutMs,
    long readTimeoutMs
) {}
