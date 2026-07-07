package com.minierp.controller;

import com.minierp.dto.common.ApiResponse;
import com.minierp.dto.request.UserProfileRequest;
import com.minierp.dto.response.UserProfileResponse;
import com.minierp.security.CustomUserDetails;
import com.minierp.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import static com.minierp.dto.common.ApiResponse.ok;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getProfile(@AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(ok(userService.getProfile(user.getUserId())));
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateProfile(@AuthenticationPrincipal CustomUserDetails user,
                                                                           @Valid @RequestBody UserProfileRequest request) {
        return ResponseEntity.ok(ok(userService.updateProfile(user.getUserId(), request)));
    }
}
