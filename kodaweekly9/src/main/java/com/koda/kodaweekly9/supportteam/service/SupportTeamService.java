package com.koda.kodaweekly9.supportteam.service;

import java.security.SecureRandom;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.koda.kodaweekly9.auditlog.models.AuditAction;
import com.koda.kodaweekly9.auditlog.models.AuditEntityType;
import com.koda.kodaweekly9.auditlog.service.AuditLogService;
import com.koda.kodaweekly9.auth.models.AppUser;
import com.koda.kodaweekly9.auth.repository.AppUserRepository;
import com.koda.kodaweekly9.common.aspect.TrackExecutionTime;
import com.koda.kodaweekly9.common.dto.PageResponse;
import com.koda.kodaweekly9.supportteam.dto.SupportTeamRequest;
import com.koda.kodaweekly9.supportteam.dto.SupportTeamResponse;
import com.koda.kodaweekly9.supportteam.dto.SupportTeamSummaryResponse;
import com.koda.kodaweekly9.supportteam.dto.UpdateSupportTeamRequest;
import com.koda.kodaweekly9.supportteam.exception.SupportTeamNotFoundCodeException;
import com.koda.kodaweekly9.supportteam.exception.SupportTeamNotFoundIdException;
import com.koda.kodaweekly9.supportteam.models.SupportTeam;
import com.koda.kodaweekly9.supportteam.repository.SupportTeamRepository;
import com.koda.kodaweekly9.ticket.exception.InvalidRequestException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SupportTeamService {
    private final SupportTeamRepository repository;

    private final AuditLogService auditLogService;
    private final AppUserRepository userRepository;

    @TrackExecutionTime
    @Transactional(readOnly = true)
    public List<SupportTeamResponse> getAll() {
        return repository.findAllByOrderByIdAsc()
                .stream()
                .map(SupportTeamResponse::from)
                .toList();
    }

    @TrackExecutionTime
    @Transactional(readOnly = true)
    public SupportTeamResponse findById(long id) {
        SupportTeam supportTeam = repository.findById(id)
                .orElseThrow(() -> new SupportTeamNotFoundIdException(id));

        return SupportTeamResponse.from(supportTeam);
    }

    @TrackExecutionTime
    @Transactional(readOnly = true)
    public SupportTeamResponse findByCode(String code) {
        SupportTeam getCode = repository.findByCode(code)
                .orElseThrow(() -> new SupportTeamNotFoundCodeException(code));

        return SupportTeamResponse.from(getCode);
    }

    @TrackExecutionTime
    @Transactional
    public SupportTeamResponse create(SupportTeamRequest request){
        String code;
        do{
            code = generateCode();
        }while(repository.existsByCode(code));

        SupportTeam supportTeam = new SupportTeam(
            code, 
            request.name(), 
            request.description()
        );

        SupportTeam save = repository.save(supportTeam);

        Long actorId = Long.valueOf(
            SecurityContextHolder.getContext()
                .getAuthentication()
                .getName()
        );

        AppUser actor = userRepository.findById(actorId)
                .orElseThrow(() -> new IllegalStateException("Authenticated user not found"));

        auditLogService.record(
            actor,
            AuditAction.SUPPORT_TEAM_CHANGED,
            AuditEntityType.SUPPORT_TEAM,
            String.valueOf(save.getId())
        );


        return SupportTeamResponse.from(save);
    }

    @TrackExecutionTime
    @Transactional
    public SupportTeamResponse update(long id, UpdateSupportTeamRequest request){
        SupportTeam supportTeam = repository.findById(id).orElseThrow(
            () -> new SupportTeamNotFoundIdException(id));
        
        supportTeam.updated(
            request.name(), 
            request.description(), 
            request.isActive());

        Long actorId = Long.valueOf(
            SecurityContextHolder.getContext()
                .getAuthentication()
                .getName()
        );

        AppUser actor = userRepository.findById(actorId)
                .orElseThrow(() -> new IllegalStateException("Authenticated user not found"));

        auditLogService.record(
            actor,
            AuditAction.SUPPORT_TEAM_CHANGED,
            AuditEntityType.SUPPORT_TEAM,
            String.valueOf(supportTeam.getId())
        );

        return SupportTeamResponse.from(supportTeam);
    }

    @TrackExecutionTime
    @Transactional
    public void delete(long id){
        if(id <= 0){
            throw new InvalidRequestException("ID harus positive");
        }

        SupportTeam supportTeam = repository.findById(id)
            .orElseThrow(() -> new SupportTeamNotFoundIdException(id));
        
        repository.delete(supportTeam);
    }

    private String generateCode(){
        String characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        SecureRandom random = new SecureRandom();

        StringBuilder code = new StringBuilder("SUP-");
        for(int i = 0; i < 5; i++){
            int index = random.nextInt(characters.length());
            code.append(characters.charAt(index));
        }
        return code.toString();
    }

    @TrackExecutionTime
    @Transactional(readOnly = true)
    public PageResponse<SupportTeamSummaryResponse> search(
            String keyword,
            Boolean active,
            Pageable pageable
    ) {
        return PageResponse.from(
                repository.findSupportTeams(keyword, active, pageable)
                        .map(SupportTeamSummaryResponse::from)
        );
    }

    
}

