package com.novacrm.backend.dto;

import com.novacrm.backend.model.OpportunityStage;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record OpportunityRequest(

    @NotBlank(message = "Title is required")
    @Size(max = 255)
    String title,

    @Size(max = 2000)
    String description,

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.00")
    @Digits(integer = 13, fraction = 2)
    BigDecimal amount,

    @NotNull(message = "Stage is required")
    OpportunityStage stage,

    @Positive
    Long companyId,

    @Positive
    Long contactId,

    LocalDate expectedCloseDate

) {}
