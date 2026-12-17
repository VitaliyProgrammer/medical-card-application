package com.vitaliy.medcard.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record UserLoginRequestDto(
        @Email(message = "{email.invalid}")
        @NotBlank(message = "{email.required}")
        String email,
        @NotBlank(message = "{password.required}")
        String password
) {
}
