package com.novacrm.backend.dto;

import java.time.LocalDateTime;

public record WorkspaceSettingsResponse(
    Long id,
    String workspaceName,
    String currency,
    String timeZone,
    LocalDateTime updatedAt
) {}
