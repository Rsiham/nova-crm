package com.novacrm.backend.service;

import com.novacrm.backend.dto.LoginRequest;
import com.novacrm.backend.model.User;
import com.novacrm.backend.model.Role;
import com.novacrm.backend.repository.UserRepository;
import com.novacrm.backend.security.JwtService;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock AuthenticationManager authenticationManager;
    @Mock UserRepository repository;
    @Mock JwtService jwtService;

    @InjectMocks AuthService service;

    @Test
    void shouldLoginSuccessfully() {
        User user = new User();
        user.setFirstName("Demo");
        user.setLastName("Admin");
        user.setEmail("admin@example.com");
        user.setRole(Role.ADMIN);
        user.setEnabled(true);

        when(repository.findByEmailIgnoreCase("admin@example.com"))
            .thenReturn(Optional.of(user));

        when(jwtService.generateToken(user))
            .thenReturn("test-jwt-token");

        var result = service.login(
            new LoginRequest(
                "ADMIN@example.com",
                "test-password"
            )
        );

        assertEquals("test-jwt-token", result.accessToken());
        assertEquals("Bearer", result.tokenType());
        assertEquals(1800, result.expiresIn());
        assertEquals(Role.ADMIN, result.user().role());

        verify(authenticationManager).authenticate(
            new UsernamePasswordAuthenticationToken(
                "admin@example.com", "test-password"
            )
        );
    }

    @Test
    void shouldRejectWrongPassword() {
        when(authenticationManager.authenticate(any()))
            .thenThrow(new BadCredentialsException("Invalid"));

        var exception = assertThrows(
            ResponseStatusException.class,
            () -> service.login(
                new LoginRequest(
                    "admin@example.com", "wrong-password"
                )
            )
        );

        assertEquals(HttpStatus.UNAUTHORIZED,
            exception.getStatusCode());

        verifyNoInteractions(jwtService);
    }

    @Test
    void shouldRejectDisabledUser() {
        User user = new User();
        user.setEnabled(false);

        when(repository.findByEmailIgnoreCase("admin@example.com"))
            .thenReturn(Optional.of(user));

        var exception = assertThrows(
            ResponseStatusException.class,
            () -> service.login(
                new LoginRequest(
                    "admin@example.com", "test-password"
                )
            )
        );

        assertEquals(HttpStatus.UNAUTHORIZED,
            exception.getStatusCode());

        verifyNoInteractions(jwtService);
    }

    @Test
    void shouldReturnCurrentUser() {
        User user = new User();
        user.setFirstName("Demo");
        user.setEmail("user@example.com");
        user.setRole(Role.USER);
        user.setEnabled(true);

        when(repository.findById(1L))
            .thenReturn(Optional.of(user));

        var result = service.getCurrentUser("1");

        assertEquals("Demo", result.firstName());
        assertEquals(Role.USER, result.role());
    }

    @Test
    void shouldRejectUnknownUser() {
        when(repository.findById(99L))
            .thenReturn(Optional.empty());

        var exception = assertThrows(
            ResponseStatusException.class,
            () -> service.getCurrentUser("99")
        );

        assertEquals(HttpStatus.UNAUTHORIZED,
            exception.getStatusCode());
    }

    @Test
    void shouldRejectInvalidSubject() {
        var exception = assertThrows(
            ResponseStatusException.class,
            () -> service.getCurrentUser("invalid-id")
        );

        assertEquals(HttpStatus.UNAUTHORIZED,
            exception.getStatusCode());

        verifyNoInteractions(repository);
    }

    @Test
    void shouldRejectOversizedPassword() {
        var exception = assertThrows(
            ResponseStatusException.class,
            () -> service.login(
                new LoginRequest(
                    "admin@example.com",
                    "a".repeat(73)
                )
            )
        );

        assertEquals(HttpStatus.UNAUTHORIZED,
            exception.getStatusCode());

        verifyNoInteractions(authenticationManager);
    }
}
