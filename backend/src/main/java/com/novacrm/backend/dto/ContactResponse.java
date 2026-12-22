package com.novacrm.backend.dto;

import com.novacrm.backend.model.ContactStatus;
import java.time.LocalDateTime;

public record ContactResponse(
    Long id,
    String firstName,
    String lastName,
    String email,
    String phone,
    String company,

    Long companyId,
    String jobTitle,
    ContactStatus status,
    LocalDateTime createdAt
) {}
