package com.novacrm.backend.dto;

import com.novacrm.backend.model.OpportunityStage;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record OpportunityResponse(
    Long id,
    String title,
    String description,
    BigDecimal amount,
    OpportunityStage stage,
    Long companyId,
    String companyName,
    Long contactId,
    String contactName,
    LocalDate expectedCloseDate,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {}
