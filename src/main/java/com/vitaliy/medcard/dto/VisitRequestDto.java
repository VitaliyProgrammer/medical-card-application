package com.vitaliy.medcard.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record VisitRequestDto(
        @Pattern(regexp = "^\\d{2,3}/\\d{2,3}$",
                message = "{visit.bloodPressure.pattern}")
        String bloodPressure,
        @Min(value = 20, message = "{visit.heartRate.min}")
        @Max(value = 250, message = "{visit.heartRate.max}")
        Integer heartRate,
        @DecimalMin(value = "30.0", message = "{visit.temperature.min}")
        @DecimalMax(value = "45.0", message = "{visit.temperature.max}")
        Double temperatureCelsius,
        @DecimalMin(value = "0.5", message = "{visit.weight.min}")
        @DecimalMax(value = "500.0", message = "{visit.weight.max}")
        Double weightKg,
        @NotBlank(message = "{visit.diagnosis.required}")
        @Size(max = 500, message = "{visit.diagnosis.size}")
        String diagnosis,
        @Size(max = 5000, message = "{visit.notes.size}")
        String notes
) {
}
