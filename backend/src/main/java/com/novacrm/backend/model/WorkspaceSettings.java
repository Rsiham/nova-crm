package com.novacrm.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "workspace_settings")
public class WorkspaceSettings {

    @Id
    private Long id = 1L;

    @Column(nullable = false, length = 100)
    private String workspaceName = "NovaCRM Workspace";

    @Column(nullable = false, length = 3)
    private String currency = "CAD";

    @Column(nullable = false, length = 100)
    private String timeZone = "America/Toronto";

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public WorkspaceSettings() {}

    @PrePersist
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getWorkspaceName() {
        return workspaceName;
    }

    public void setWorkspaceName(String workspaceName) {
        this.workspaceName = workspaceName;
    }

    public String getCurrency() {
        return currency;
    }

    public String getTimeZone() {
        return timeZone;
    }

    public void setTimeZone(String timeZone) {
        this.timeZone = timeZone;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
