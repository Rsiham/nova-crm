package com.novacrm.backend.service;

import com.novacrm.backend.dto.*;
import com.novacrm.backend.model.User;
import com.novacrm.backend.repository.UserRepository;
import com.novacrm.backend.security.JwtService;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;
import java.nio.charset.StandardCharsets;

@Service
@Transactional(readOnly = true)
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository repository;
    private final JwtService jwtService;

    public AuthService(
        AuthenticationManager authenticationManager,
        UserRepository repository,
        JwtService jwtService
    ) {
        this.authenticationManager = authenticationManager;
        this.repository = repository;
        this.jwtService = jwtService;
    }

    public AuthResponse login(LoginRequest request) {

        String email = request.email()
            .trim()
            .toLowerCase(Locale.ROOT);

        if (request.password()
            .getBytes(StandardCharsets.UTF_8).length > 72) {
            throw invalidCredentials();
        }

        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    email,
                    request.password()
                )
            );
        } catch (AuthenticationException ex) {
            throw invalidCredentials();
        }

        User user = repository.findByEmailIgnoreCase(email)
            .filter(User::isEnabled)
            .orElseThrow(this::invalidCredentials);

        String token = jwtService.generateToken(user);

        return new AuthResponse(
            token,
            "Bearer",
            1800,
            toResponse(user)
        );
    }

    public UserResponse getCurrentUser(String subject) {

        Long id;

        try {
            id = Long.valueOf(subject);
        } catch (NumberFormatException ex) {
            throw invalidCredentials();
        }

        User user = repository.findById(id)
            .filter(User::isEnabled)
            .orElseThrow(this::invalidCredentials);

        return toResponse(user);
    }

    private ResponseStatusException invalidCredentials() {
        return new ResponseStatusException(
            HttpStatus.UNAUTHORIZED,
            "Invalid credentials"
        );
    }

    private UserResponse toResponse(User user) {
        return new UserResponse(
            user.getId(),
            user.getFirstName(),
            user.getLastName(),
            user.getEmail(),
            user.getRole()
        );
    }
}
