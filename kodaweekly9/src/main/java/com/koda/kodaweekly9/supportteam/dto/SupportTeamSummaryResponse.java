package com.koda.kodaweekly9.supportteam.dto;

public record SupportTeamSummaryResponse(
        Long id,
        String name,
        String description,
        Boolean isActive,
        Long memberCount
) {
    public static SupportTeamSummaryResponse from(SupportTeamSummary summary) {
        return new SupportTeamSummaryResponse(
                summary.id(),
                summary.name(),
                summary.description(),
                summary.isActive(),
                summary.memberCount()
        );
    }
}