package com.novacrm.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CompanyRequest(

    @NotBlank(message = "Company name is required")
    @Size(max = 255)
    String name,

    @Size(max = 255)
    String industry,

    @Size(max = 255)
    String website,

    @Email(message = "Invalid email address")
    @Size(max = 255)
    String email,

    @Size(max = 255)
    String phone,

    @Size(max = 255)
    String address

) {}
