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
                message = "Blood pressure must look like 120/80")
        String bloodPressure,
        @Min(value = 20, message = "Heart rate must be at least 20")
        @Max(value = 250, message = "Heart rate must be at most 250")
        Integer heartRate,
        @DecimalMin(value = "30.0", message = "Temperature must be at least 30 °C")
        @DecimalMax(value = "45.0", message = "Temperature must be at most 45 °C")
        Double temperatureCelsius,
        @DecimalMin(value = "0.5", message = "Weight must be at least 0.5 kg")
        @DecimalMax(value = "500.0", message = "Weight must be at most 500 kg")
        Double weightKg,
        @NotBlank(message = "Diagnosis can't be blank")
        @Size(max = 500, message = "Diagnosis must be at most 500 characters")
        String diagnosis,
        @Size(max = 5000, message = "Notes must be at most 5000 characters")
        String notes
) {
}
