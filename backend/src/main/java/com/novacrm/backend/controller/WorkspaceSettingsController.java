package com.novacrm.backend.controller;

import com.novacrm.backend.dto.WorkspaceSettingsRequest;
import com.novacrm.backend.dto.WorkspaceSettingsResponse;
import com.novacrm.backend.service.WorkspaceSettingsService;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings")
@CrossOrigin(origins = "http://localhost:5173")
public class WorkspaceSettingsController {

    private final WorkspaceSettingsService service;

    public WorkspaceSettingsController(
        WorkspaceSettingsService service
    ) {
        this.service = service;
    }

    @GetMapping
    public WorkspaceSettingsResponse getSettings() {
        return service.getSettings();
    }

    @PutMapping
    public WorkspaceSettingsResponse updateSettings(
        @Valid @RequestBody WorkspaceSettingsRequest request
    ) {
        return service.updateSettings(request);
    }
}
