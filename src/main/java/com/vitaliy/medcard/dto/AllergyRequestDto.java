package com.vitaliy.medcard.dto;

import com.vitaliy.medcard.model.status.AllergySeverity;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import java.time.LocalDate;

public record AllergyRequestDto(
        @NotBlank(message = "{allergy.name.required}")
        String name,
        @NotNull(message = "{allergy.severity.required}")
        AllergySeverity severity,
        @PastOrPresent(message = "{diagnosedAt.future}")
        LocalDate diagnosedAt
) {
}
