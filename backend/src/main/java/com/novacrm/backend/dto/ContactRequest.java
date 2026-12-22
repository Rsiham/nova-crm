package com.novacrm.backend.dto;

import com.novacrm.backend.model.ContactStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ContactRequest(

    @NotBlank(message = "First name is required")
    @Size(max = 100)
    String firstName,

    @NotBlank(message = "Last name is required")
    @Size(max = 100)
    String lastName,

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email address")
    @Size(max = 255)
    String email,

    @Size(max = 30)
    String phone,

    @Size(max = 150)
    String company,

    Long companyId,

    @Size(max = 150)
    String jobTitle,

    ContactStatus status

) {}
