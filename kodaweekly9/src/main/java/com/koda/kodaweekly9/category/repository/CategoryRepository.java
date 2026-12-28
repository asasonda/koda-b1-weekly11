package com.koda.kodaweekly9.category.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.koda.kodaweekly9.category.models.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    Optional<Category> findByCode(String code);
    boolean existsByCode(String code);

    boolean existsBySupportTeamId(long supportTeamId);
    List<Category> findAllByOrderByIdAsc();

    @Query(
        value = """
            SELECT c FROM Category c
            LEFT JOIN FETCH c.supportTeam
            WHERE (
                :keyword = ''
                OR LOWER(c.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
            )
            AND (:supportTeamId IS NULL OR c.supportTeam.id = :supportTeamId)
            AND (:requiresApproval IS NULL OR c.requiresApproval = :requiresApproval)
            AND (:isActive IS NULL OR c.isActive = :isActive)
            """,
        countQuery = """
            SELECT COUNT(c) FROM Category c
            WHERE (
                :keyword = ''
                OR LOWER(c.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
            )
            AND (:supportTeamId IS NULL OR c.supportTeam.id = :supportTeamId)
            AND (:requiresApproval IS NULL OR c.requiresApproval = :requiresApproval)
            AND (:isActive IS NULL OR c.isActive = :isActive)
            """
    )
    Page<Category> searchCategories(
        @Param("keyword") String keyword,
        @Param("supportTeamId") Long supportTeamId,
        @Param("requiresApproval") Boolean requiresApproval,
        @Param("isActive") Boolean isActive,
        Pageable pageable
    );
}
