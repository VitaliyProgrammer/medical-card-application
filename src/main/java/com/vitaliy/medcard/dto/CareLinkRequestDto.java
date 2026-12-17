package com.vitaliy.medcard.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record CareLinkRequestDto(
        @NotBlank(message = "{careLink.email.required}")
        @Email(message = "{email.invalid}")
        String doctorEmail
) {
}
