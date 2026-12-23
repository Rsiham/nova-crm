package com.novacrm.backend.dto;

import com.novacrm.backend.model.TaskStatus;
import com.novacrm.backend.model.TaskPriority;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record TaskResponse(

    Long id,
    String title,
    String description,
    TaskStatus status,
    TaskPriority priority,
    LocalDate dueDate,

    Long companyId,
    String companyName,

    Long contactId,
    String contactName,

    Long opportunityId,
    String opportunityTitle,

    LocalDateTime createdAt,
    LocalDateTime updatedAt,
    LocalDateTime completedAt

) {}
