package com.minierp.dto.response;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UserProfileResponse {
    private Long id;
    private String fullName;
    private String email;
    private String role;
    private Boolean emailNotifications;
    private Boolean lowStockAlerts;
    private Boolean paymentReminders;
    private Boolean systemUpdates;
}
