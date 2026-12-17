package com.vitaliy.medcard.dto;

import com.vitaliy.medcard.model.status.ConditionStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import java.time.LocalDate;

public record ConditionRequestDto(
        @NotBlank(message = "{condition.name.required}")
        String name,
        @NotNull(message = "{condition.status.required}")
        ConditionStatus status,
        @PastOrPresent(message = "{diagnosedAt.future}")
        LocalDate diagnosedAt
) {
}
