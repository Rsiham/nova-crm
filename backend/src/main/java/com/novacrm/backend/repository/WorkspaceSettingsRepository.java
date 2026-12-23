package com.novacrm.backend.repository;

import com.novacrm.backend.model.WorkspaceSettings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface WorkspaceSettingsRepository
        extends JpaRepository<WorkspaceSettings, Long> {
}
