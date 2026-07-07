package com.minierp.controller;

import com.minierp.dto.common.ApiResponse;
import com.minierp.dto.request.ChangePasswordRequest;
import com.minierp.dto.request.LoginRequest;
import com.minierp.dto.response.AuthResponse;
import com.minierp.security.CustomUserDetails;
import com.minierp.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(authService.login(request)));
    }

    @PutMapping("/change-password")
    public ResponseEntity<ApiResponse<String>> changePassword(@AuthenticationPrincipal CustomUserDetails user,
                                                               @Valid @RequestBody ChangePasswordRequest request) {
        authService.changePassword(user.getUserId(), request);
        return ResponseEntity.ok(ApiResponse.ok("Password changed successfully"));
    }
}
