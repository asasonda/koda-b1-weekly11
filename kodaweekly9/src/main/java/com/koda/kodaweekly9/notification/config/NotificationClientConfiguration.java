package com.koda.kodaweekly9.notification.config;

import java.net.http.HttpClient;
import java.time.Duration;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import com.koda.kodaweekly9.notification.exception.NotificationException;

import io.github.resilience4j.retry.Retry;
import io.github.resilience4j.retry.RetryConfig;
import lombok.extern.slf4j.Slf4j;

@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(NotificationProperties.class)
@Slf4j
public class NotificationClientConfiguration {

    @Bean(name = "notificationRestClient")
    public RestClient notificationRestClient(
            RestClient.Builder builder,
            NotificationProperties properties
    ) {
        String baseUrl = (properties.baseUrl() == null || properties.baseUrl().isBlank())
                ? "http://127.0.0.1:9097"
                : properties.baseUrl().trim();

        int connectMs = Math.max(100, properties.connectionTimeoutMs());
        long readMs = Math.max(100L, properties.readTimeoutMs());

        HttpClient jdkClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofMillis(connectMs))
                .build();

        JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory(jdkClient);
        factory.setReadTimeout(Duration.ofMillis(readMs));

        RestClient.Builder configured = builder
                .baseUrl(baseUrl)
                .requestFactory(factory)
                .defaultHeader("Content-Type", "application/json");

        if (properties.apiKey() != null && !properties.apiKey().isBlank()) {
            configured.defaultHeader("X-API-Key", properties.apiKey().trim());
        }

        return configured.build();
    }

    @Bean(name = "notificationGetRetry")
    public Retry notificationGetRetry() {
        var config = RetryConfig.custom()
                .maxAttempts(2)
                .waitDuration(Duration.ofMillis(150))
                .retryOnException(
                        ex -> ex instanceof NotificationException e
                                && e.getStatus() == HttpStatus.SERVICE_UNAVAILABLE)
                .build();
        Retry retry = Retry.of("notification-get", config);

        retry.getEventPublisher()
            .onRetry(event -> log.warn(
                    "Retry notification API: attempt={}, eventId belum tersedia, error={}",
                    event.getNumberOfRetryAttempts(),
                    event.getLastThrowable().getMessage()
            ));

        return retry;
    }
}
