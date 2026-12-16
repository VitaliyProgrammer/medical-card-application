package com.vitaliy.medcard.controller;

import com.vitaliy.medcard.dto.UserResponseDto;
import com.vitaliy.medcard.mapper.UserMapper;
import com.vitaliy.medcard.security.CurrentUserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "Users", description = "The signed-in user's account")
public class UserController {

    private final CurrentUserService currentUserService;
    private final UserMapper userMapper;

    @GetMapping("/me")
    @ResponseStatus(HttpStatus.OK)
    @Operation(summary = "Get the signed-in user's account (any role)")
    public UserResponseDto getCurrentUser(Authentication authentication) {
        return userMapper.toResponseDto(currentUserService.getCurrentUser(authentication));
    }
}
