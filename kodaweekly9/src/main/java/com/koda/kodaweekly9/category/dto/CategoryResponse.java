package com.koda.kodaweekly9.category.dto;

import com.koda.kodaweekly9.category.models.Category;
import com.koda.kodaweekly9.supportteam.models.SupportTeam;

public record CategoryResponse(
    long id,
    String code,
    String name,
    String description,
    Boolean isActive,
    Boolean requiresApproval,
    Long supportTeamId,
    String supportTeamCode,
    String supportTeamName
) {
    public static CategoryResponse from(Category category) {
        SupportTeam supportTeam = category.getSupportTeam();
        return new CategoryResponse(
            category.getId(),
            category.getCode(),
            category.getName(),
            category.getDescription(),
            category.getIsActive(),
            category.getRequiresApproval(),
            supportTeam != null ? supportTeam.getId() : null,
            supportTeam != null ? supportTeam.getCode() : null,
            supportTeam != null ? supportTeam.getName() : null
        );
    }
}
