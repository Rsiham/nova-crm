package com.novacrm.backend.dto;

import com.novacrm.backend.model.TaskStatus;
import com.novacrm.backend.model.TaskPriority;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record TaskRequest(

    @NotBlank(message = "Title is required")
    @Size(max = 255)
    String title,

    @Size(max = 2000)
    String description,

    @NotNull(message = "Status is required")
    TaskStatus status,

    @NotNull(message = "Priority is required")
    TaskPriority priority,

    LocalDate dueDate,

    @Positive
    Long companyId,

    @Positive
    Long contactId,

    @Positive
    Long opportunityId

) {}
