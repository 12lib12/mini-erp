package com.minierp.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class UserProfileRequest {
    @NotBlank private String fullName;
    @NotBlank private String email;
    private Boolean emailNotifications;
    private Boolean lowStockAlerts;
    private Boolean paymentReminders;
    private Boolean systemUpdates;
}
