package com.novacrm.backend.dto;

import com.novacrm.backend.model.Role;

public record UserResponse(
    Long id,
    String firstName,
    String lastName,
    String email,
    Role role
) {}
