package com.novacrm.backend.security;

import com.novacrm.backend.model.User;
import com.novacrm.backend.model.Role;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;

import java.time.Instant;
import java.time.Duration;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class JwtServiceTest {

    private SecurityConfig config;
    private JwtService service;
    private JwtDecoder decoder;
    private JwtEncoder encoder;

    @BeforeEach
    void setUp() {
        config = new SecurityConfig();

        var key = config.jwtSecretKey("ab".repeat(32));

        encoder = config.jwtEncoder(key);
        decoder = config.jwtDecoder(key);
        service = new JwtService(encoder);
    }

    private User createUser(Role role) {
        User user = mock(User.class);

        when(user.getId()).thenReturn(1L);
        when(user.getRole()).thenReturn(role);

        return user;
    }

    @Test
    void shouldGenerateValidAdminToken() {
        String token = service.generateToken(
            createUser(Role.ADMIN)
        );

        Jwt jwt = decoder.decode(token);

        assertEquals("1", jwt.getSubject());
        assertEquals("ADMIN", jwt.getClaimAsString("role"));
        assertEquals("novacrm", jwt.getClaimAsString("iss"));
        assertEquals("HS256", jwt.getHeaders().get("alg"));
    }

    @Test
    void shouldExpireAfterThirtyMinutes() {
        Jwt jwt = decoder.decode(
            service.generateToken(createUser(Role.USER))
        );

        assertEquals(
            1800,
            Duration.between(
                jwt.getIssuedAt(),
                jwt.getExpiresAt()
            ).getSeconds()
        );
    }

    @Test
    void shouldRejectInvalidToken() {
        assertThrows(
            JwtException.class,
            () -> decoder.decode("invalid-token")
        );
    }

    @Test
    void shouldRejectWrongSignature() {
        String token = service.generateToken(
            createUser(Role.ADMIN)
        );

        var otherKey = config.jwtSecretKey(
            "cd".repeat(32)
        );

        JwtDecoder otherDecoder =
            config.jwtDecoder(otherKey);

        assertThrows(
            JwtException.class,
            () -> otherDecoder.decode(token)
        );
    }

    @Test
    void shouldRejectExpiredToken() {
        Instant now = Instant.now();

        var claims = JwtClaimsSet.builder()
            .issuer("novacrm")
            .subject("1")
            .issuedAt(now.minusSeconds(3600))
            .expiresAt(now.minusSeconds(600))
            .claim("role", "ADMIN")
            .build();

        var header = JwsHeader
            .with(MacAlgorithm.HS256)
            .build();

        String token = encoder.encode(
            JwtEncoderParameters.from(header, claims)
        ).getTokenValue();

        assertThrows(
            JwtException.class,
            () -> decoder.decode(token)
        );
    }

    @Test
    void shouldConvertUserRole() {
        Jwt jwt = decoder.decode(
            service.generateToken(createUser(Role.USER))
        );

        var authentication = config
            .jwtAuthenticationConverter()
            .convert(jwt);

        assertNotNull(authentication);

        assertTrue(authentication.getAuthorities()
            .stream()
            .anyMatch(authority ->
                authority.getAuthority().equals("ROLE_USER")
            ));
    }

    @Test
    void shouldRejectShortSecret() {
        assertThrows(
            IllegalStateException.class,
            () -> config.jwtSecretKey("ab".repeat(8))
        );
    }
}
