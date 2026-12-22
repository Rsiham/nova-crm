package com.novacrm.backend.dto;

import java.time.LocalDateTime;

public record CompanyResponse(
    Long id,
    String name,
    String industry,
    String website,
    String email,
    String phone,
    String address,
    LocalDateTime createdAt
) {}
