package com.novacrm.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record WorkspaceSettingsRequest(

    @NotBlank(message = "Workspace name is required")
    @Size(max = 100)
    String workspaceName,

    @NotBlank(message = "Time zone is required")
    @Size(max = 100)
    String timeZone

) {}
