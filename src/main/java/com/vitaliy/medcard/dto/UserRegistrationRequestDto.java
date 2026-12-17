package com.vitaliy.medcard.dto;

import com.vitaliy.medcard.model.status.UserRole;
import com.vitaliy.medcard.validation.PasswordMatch;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@PasswordMatch
public class UserRegistrationRequestDto {

    @Email(message = "{email.invalid}")
    @NotBlank(message = "{email.required}")
    private String email;

    @NotBlank(message = "{password.required}")
    @Size(min = 8, max = 64, message = "{password.size}")
    @Pattern(
            regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^a-zA-Z0-9\\s]).+$",
            message = "{password.pattern}")
    private String password;

    @NotBlank(message = "{password.repeat.required}")
    private String repeatPassword;

    @NotBlank(message = "{fullName.required}")
    private String fullName;

    @NotNull(message = "{role.required}")
    private UserRole role;
}
