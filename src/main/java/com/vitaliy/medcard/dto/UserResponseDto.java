package com.vitaliy.medcard.dto;

import com.vitaliy.medcard.model.status.UserRole;

public record UserResponseDto(
        Long id,
        String email,
        String fullName,
        UserRole role
) {
}
