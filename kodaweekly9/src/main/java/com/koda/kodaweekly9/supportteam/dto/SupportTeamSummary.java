package com.koda.kodaweekly9.supportteam.dto;

public record SupportTeamSummary(
    Long id,
    String name,
    String description,
    Boolean isActive,
    Long memberCount
) {}
