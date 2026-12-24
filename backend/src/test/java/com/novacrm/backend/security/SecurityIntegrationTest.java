package com.novacrm.backend.security;

import com.novacrm.backend.controller.ContactController;
import com.novacrm.backend.controller.WorkspaceSettingsController;
import com.novacrm.backend.dto.WorkspaceSettingsResponse;
import com.novacrm.backend.service.ContactService;
import com.novacrm.backend.service.WorkspaceSettingsService;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.http.MediaType;

import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@EnableWebSecurity
@WebMvcTest(controllers = {
    ContactController.class,
    WorkspaceSettingsController.class
})
@Import({
    SecurityConfig.class,
    PasswordConfig.class
})
@TestPropertySource(properties = {
    "app.jwt.secret=abababababababababababababababababababababababababababababababab"
})
class SecurityIntegrationTest {

    @Autowired
    MockMvc mockMvc;

    @Autowired
    JwtEncoder jwtEncoder;

    @MockitoBean
    ContactService contactService;

    @MockitoBean
    WorkspaceSettingsService settingsService;

    @MockitoBean
    CustomUserDetailsService userDetailsService;

    private String token(String role) {
        Instant now = Instant.now();

        var claims = JwtClaimsSet.builder()
            .issuer("novacrm")
            .subject("1")
            .issuedAt(now)
            .expiresAt(now.plusSeconds(1800))
            .claim("role", role)
            .build();

        var header = JwsHeader
            .with(MacAlgorithm.HS256)
            .build();

        return jwtEncoder.encode(
            JwtEncoderParameters.from(header, claims)
        ).getTokenValue();
    }

    private WorkspaceSettingsResponse settings() {
        return new WorkspaceSettingsResponse(
            1L,
            "NovaCRM Test",
            "CAD",
            "America/Toronto",
            LocalDateTime.now()
        );
    }

    private String settingsJson() {
        return """
            {
                "workspaceName": "NovaCRM Test",
                "timeZone": "America/Toronto"
            }
            """;
    }

    @Test
    void shouldRejectAnonymousAccess() throws Exception {
        mockMvc.perform(get("/api/contacts"))
            .andExpect(status().isUnauthorized());

        verifyNoInteractions(contactService);
    }

    @Test
    void shouldRejectInvalidJwt() throws Exception {
        mockMvc.perform(
            get("/api/contacts")
                .header("Authorization", "Bearer invalid-token")
        ).andExpect(status().isUnauthorized());

        verifyNoInteractions(contactService);
    }

    @Test
    void shouldAllowUserToReadContacts() throws Exception {
        when(contactService.getAllContacts())
            .thenReturn(List.of());

        mockMvc.perform(
            get("/api/contacts")
                .header("Authorization",
                    "Bearer " + token("USER"))
        ).andExpect(status().isOk())
         .andExpect(content().json("[]"));
    }

    @Test
    void shouldAllowUserToReadSettings() throws Exception {
        when(settingsService.getSettings())
            .thenReturn(settings());

        mockMvc.perform(
            get("/api/settings")
                .header("Authorization",
                    "Bearer " + token("USER"))
        ).andExpect(status().isOk())
         .andExpect(jsonPath("$.currency").value("CAD"));
    }

    @Test
    void shouldRejectUserUpdatingSettings() throws Exception {
        mockMvc.perform(
            put("/api/settings")
                .header("Authorization",
                    "Bearer " + token("USER"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(settingsJson())
        ).andExpect(status().isForbidden());

        verifyNoInteractions(settingsService);
    }

    @Test
    void shouldAllowAdminToUpdateSettings() throws Exception {
        when(settingsService.updateSettings(any()))
            .thenReturn(settings());

        mockMvc.perform(
            put("/api/settings")
                .header("Authorization",
                    "Bearer " + token("ADMIN"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(settingsJson())
        ).andExpect(status().isOk())
         .andExpect(jsonPath("$.workspaceName")
             .value("NovaCRM Test"));

        verify(settingsService).updateSettings(any());
    }

    @Test
    void shouldRejectUnknownEndpoint() throws Exception {
        mockMvc.perform(
            get("/api/unknown")
                .header("Authorization",
                    "Bearer " + token("ADMIN"))
        ).andExpect(status().isForbidden());
    }

    @Test
    void shouldRejectUnknownRole() throws Exception {
        mockMvc.perform(
            get("/api/contacts")
                .header("Authorization",
                    "Bearer " + token("GUEST"))
        ).andExpect(status().isForbidden());

        verifyNoInteractions(contactService);
    }

    @Test
    void shouldAllowDemoToReadContacts() throws Exception {
        when(contactService.getAllContacts())
            .thenReturn(List.of());

        mockMvc.perform(
            get("/api/contacts")
                .header("Authorization",
                    "Bearer " + token("DEMO"))
        ).andExpect(status().isOk());
    }

    @Test
    void shouldAllowDemoToReadSettings() throws Exception {
        when(settingsService.getSettings())
            .thenReturn(settings());

        mockMvc.perform(
            get("/api/settings")
                .header("Authorization",
                    "Bearer " + token("DEMO"))
        ).andExpect(status().isOk());
    }

    @Test
    void shouldRejectDemoWritingContacts() throws Exception {
        String bearer = "Bearer " + token("DEMO");

        mockMvc.perform(post("/api/contacts")
            .header("Authorization", bearer))
            .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/contacts/1")
            .header("Authorization", bearer))
            .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/contacts/1")
            .header("Authorization", bearer))
            .andExpect(status().isForbidden());

        verifyNoInteractions(contactService);
    }

    @Test
    void shouldRejectDemoUpdatingSettings() throws Exception {
        mockMvc.perform(
            put("/api/settings")
                .header("Authorization",
                    "Bearer " + token("DEMO"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(settingsJson())
        ).andExpect(status().isForbidden());

        verifyNoInteractions(settingsService);
    }

}
