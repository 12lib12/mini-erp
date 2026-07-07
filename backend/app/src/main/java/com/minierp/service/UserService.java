package com.minierp.service;

import com.minierp.dto.request.UserProfileRequest;
import com.minierp.dto.response.UserProfileResponse;
import com.minierp.entity.User;
import com.minierp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepo;

    public UserProfileResponse getProfile(Long userId) {
        User u = userRepo.findById(userId).orElseThrow();
        return toResponse(u);
    }

    @Transactional
    public UserProfileResponse updateProfile(Long userId, UserProfileRequest req) {
        User u = userRepo.findById(userId).orElseThrow();
        u.setFullName(req.getFullName());
        u.setEmail(req.getEmail());
        if (req.getEmailNotifications() != null) u.setEmailNotifications(req.getEmailNotifications());
        if (req.getLowStockAlerts() != null) u.setLowStockAlerts(req.getLowStockAlerts());
        if (req.getPaymentReminders() != null) u.setPaymentReminders(req.getPaymentReminders());
        if (req.getSystemUpdates() != null) u.setSystemUpdates(req.getSystemUpdates());
        userRepo.save(u);
        return toResponse(u);
    }

    private UserProfileResponse toResponse(User u) {
        return UserProfileResponse.builder()
                .id(u.getId()).fullName(u.getFullName()).email(u.getEmail()).role(u.getRole())
                .emailNotifications(u.getEmailNotifications()).lowStockAlerts(u.getLowStockAlerts())
                .paymentReminders(u.getPaymentReminders()).systemUpdates(u.getSystemUpdates()).build();
    }
}
