package com.vitaliy.medcard.dto;

import com.vitaliy.medcard.validation.ResetPasswordMatch;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@ResetPasswordMatch
public record ResetPasswordRequestDto(
        @NotBlank(message = "{resetToken.required}")
        String token,

        @NotBlank(message = "{password.required}")
        @Size(min = 8, max = 64, message = "{password.size}")
        @Pattern(
                regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^a-zA-Z0-9\\s]).+$",
                message = "{password.pattern}")
        String newPassword,

        @NotBlank(message = "{password.repeat.required}")
        String confirmPassword
) {
}
