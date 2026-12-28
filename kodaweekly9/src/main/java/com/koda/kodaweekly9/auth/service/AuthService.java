package com.koda.kodaweekly9.auth.service;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.koda.kodaweekly9.auditlog.models.AuditAction;
import com.koda.kodaweekly9.auditlog.models.AuditEntityType;
import com.koda.kodaweekly9.auditlog.service.AuditLogService;
import com.koda.kodaweekly9.auth.dto.auth.LoginRequest;
import com.koda.kodaweekly9.auth.dto.auth.RegisterRequest;
import com.koda.kodaweekly9.auth.dto.auth.TokenResponse;
import com.koda.kodaweekly9.auth.dto.auth.UserResponse;
import com.koda.kodaweekly9.auth.models.AppUser;
import com.koda.kodaweekly9.auth.repository.AppUserRepository;
import com.koda.kodaweekly9.auth.security.AppUserPrincipal;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final PasswordEncoder passwordEncoder;
    private final AccountService accountService;
    private final AuthenticationManager manager;
    private final TokenService tokenService;

    private final AuditLogService auditLogService;
    private final AppUserRepository userRepository;

    public UserResponse register(RegisterRequest request){
        var hash = passwordEncoder.encode(request.password());
        return accountService.createUser(request, hash);
    }

    public TokenResponse login(LoginRequest request){
        var attempt = UsernamePasswordAuthenticationToken.unauthenticated(request.email(), request.password());

        try{
            var result = manager.authenticate(attempt);
            var principal = (AppUserPrincipal) result.getPrincipal();
            var token = tokenService.issue(principal);

            AppUser user = userRepository.findById(principal.getUserId())
                .orElseThrow();

            auditLogService.record(
                user, 
                AuditAction.LOGIN_SUCCESS, 
                AuditEntityType.USER, 
                String.valueOf(user.getId())
            );

            return token;
        }
        catch(AuthenticationException e){
            auditLogService.record(
                null, 
                AuditAction.LOGIN_FAILED, 
                AuditEntityType.USER, 
                request.email()
            );

            throw e;
        }
        
    }
}
