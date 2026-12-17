package com.vitaliy.medcard.dto;

import com.vitaliy.medcard.model.status.ReminderType;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public record ReminderRequestDto(
        @NotBlank(message = "{reminder.title.required}")
        String title,
        @NotNull(message = "{reminder.type.required}")
        ReminderType type,
        @NotNull(message = "{reminder.dueAt.required}")
        @FutureOrPresent(message = "{reminder.dueAt.past}")
        LocalDateTime dueAt
) {
}
