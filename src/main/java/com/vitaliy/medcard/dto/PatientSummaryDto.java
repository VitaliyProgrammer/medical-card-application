package com.vitaliy.medcard.dto;

import java.time.LocalDateTime;
import java.util.List;

public record PatientSummaryDto(
        Long id,
        String fullName,
        Integer age,
        List<String> allergies,
        boolean hasActiveConditions,
        LocalDateTime lastVisitAt
) {
}
