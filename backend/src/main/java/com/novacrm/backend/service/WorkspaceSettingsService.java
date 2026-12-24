package com.novacrm.backend.service;

import com.novacrm.backend.dto.WorkspaceSettingsRequest;
import com.novacrm.backend.dto.WorkspaceSettingsResponse;
import com.novacrm.backend.model.WorkspaceSettings;
import com.novacrm.backend.repository.WorkspaceSettingsRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.ZoneId;

@Service
@Transactional
public class WorkspaceSettingsService {

    private final WorkspaceSettingsRepository repository;

    public WorkspaceSettingsService(
        WorkspaceSettingsRepository repository
    ) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public WorkspaceSettingsResponse getSettings() {
        return toResponse(
            repository.findById(1L)
                .orElseGet(WorkspaceSettings::new)
        );
    }

    public WorkspaceSettingsResponse updateSettings(
        WorkspaceSettingsRequest request
    ) {
        String timeZone = request.timeZone().trim();

        if (!ZoneId.getAvailableZoneIds().contains(timeZone)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid time zone"
            );
        }

        WorkspaceSettings settings = findOrCreate();

        settings.setWorkspaceName(
            request.workspaceName().trim()
        );

        settings.setTimeZone(timeZone);

        return toResponse(
            repository.saveAndFlush(settings)
        );
    }

    private WorkspaceSettings findOrCreate() {
        return repository.findById(1L)
            .orElseGet(() ->
                repository.saveAndFlush(
                    new WorkspaceSettings()
                )
            );
    }

    private WorkspaceSettingsResponse toResponse(
        WorkspaceSettings settings
    ) {
        return new WorkspaceSettingsResponse(
            settings.getId(),
            settings.getWorkspaceName(),
            settings.getCurrency(),
            settings.getTimeZone(),
            settings.getUpdatedAt()
        );
    }
}
