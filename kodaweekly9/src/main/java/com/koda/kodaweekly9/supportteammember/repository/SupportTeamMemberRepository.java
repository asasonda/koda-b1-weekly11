package com.koda.kodaweekly9.supportteammember.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.koda.kodaweekly9.auth.models.AppUser;
import com.koda.kodaweekly9.supportteammember.models.SupportTeamMember;

public interface SupportTeamMemberRepository extends JpaRepository<SupportTeamMember, Long> {
    
    @EntityGraph(attributePaths = {"user", "supportTeam"})
    @Query("""
        select stm
        from SupportTeamMember stm
        where stm.supportTeam.id = :supportTeamId
        and (:memberRole is null or stm.memberRole = :memberRole)
        and (:isActive is null or stm.isActive = :isActive)
        and (:userId is null or stm.user.id = :userId)
        """)
    Page<SupportTeamMember> findByFiltered(
        @Param("supportTeamId") long supportTeamId,
        @Param("memberRole") String memberRole,
        @Param("isActive") Boolean isActive,
        @Param("userId") Long userId,
        Pageable pageable
    );

    boolean existsBySupportTeam_IdAndUser_Id(long supportTeamId, long userId);
    boolean existsBySupportTeam_IdAndUser_IdAndIsActiveTrue(long supportTeamId, long userId);

    boolean existsBySupportTeam_IdAndUser_IdAndMemberRoleAndIsActiveTrue(
        Long supportTeamId,
        Long userId,
        String memberRole
    );

    @Query("""
        select stm.user
        from SupportTeamMember stm
        where stm.supportTeam.id = :supportTeamId
        and stm.memberRole = 'SUPERVISOR'
        and stm.isActive = true
        """)
    List<AppUser> findActiveSupervisorsBySupportTeamId(
        @Param("supportTeamId") Long supportTeamId
    );
}
