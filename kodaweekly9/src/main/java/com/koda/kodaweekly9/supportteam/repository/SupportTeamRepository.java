package com.koda.kodaweekly9.supportteam.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.koda.kodaweekly9.supportteam.dto.SupportTeamSummary;
import com.koda.kodaweekly9.supportteam.models.SupportTeam;

public interface  SupportTeamRepository extends JpaRepository<SupportTeam, Long>{
    
    @Query("""
        select st
        from SupportTeam st
        where st.code = :code
        """)
    Optional<SupportTeam> findByCode(@Param("code") String code);

    boolean existsByCode(String code);

    List<SupportTeam> findAllByOrderByIdAsc();


    @Query(
        value = """
            SELECT new com.koda.kodaweekly9.supportteam.dto.SupportTeamSummary(
                st.id,
                st.name,
                st.description,
                st.isActive,
                COUNT(m.id)
            )
            FROM SupportTeam st
            LEFT JOIN st.members m
            WHERE
                (
                    :keyword IS NULL
                    OR :keyword = ''
                    OR LOWER(st.code) LIKE LOWER(CONCAT('%', :keyword, '%'))
                    OR LOWER(st.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
                    OR LOWER(st.description) LIKE LOWER(CONCAT('%', :keyword, '%'))
                )
                AND (
                    :active IS NULL
                    OR st.isActive = :active
                )
            GROUP BY st.id, st.name, st.description, st.isActive
            """,
        countQuery = """
            SELECT COUNT(st)
            FROM SupportTeam st
            WHERE
                (
                    :keyword IS NULL
                    OR :keyword = ''
                    OR LOWER(st.code) LIKE LOWER(CONCAT('%', :keyword, '%'))
                    OR LOWER(st.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
                    OR LOWER(st.description) LIKE LOWER(CONCAT('%', :keyword, '%'))
                )
                AND (
                    :active IS NULL
                    OR st.isActive = :active
                )
            """
    )
    Page<SupportTeamSummary> findSupportTeams(
        @Param("keyword") String keyword,
        @Param("active") Boolean active,
        Pageable pageable
    );

    
}
