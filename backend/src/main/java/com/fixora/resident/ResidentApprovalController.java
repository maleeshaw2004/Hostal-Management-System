package com.fixora.resident;

import com.fixora.dto.PendingResidentApplicationResponse;
import com.fixora.entity.User;
import com.fixora.repository.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/manager/resident-applications")
public class ResidentApprovalController {

    private final ResidentApprovalService residentApprovalService;
    private final UserRepository userRepository;

    public ResidentApprovalController(
            ResidentApprovalService residentApprovalService,
            UserRepository userRepository) {

        this.residentApprovalService = residentApprovalService;
        this.userRepository = userRepository;
    }

    // ==========================================
    // GET AUTHENTICATED MANAGER
    // ==========================================

    private User getAuthenticatedManager(Authentication authentication) {

       User manager = (User) authentication.getPrincipal();

       boolean isManager = manager.getRoles().stream()
            .anyMatch(role ->
                    "PROPERTY_MANAGER".equals(role.getRoleName()));

    if (!isManager) {
         throw new RuntimeException(
                "Only Property Managers can perform this action!");
    }

    return manager;
    }

    // ==========================================
    // GET PENDING RESIDENT APPLICATIONS
    // ==========================================

    @GetMapping("/pending")
    public ResponseEntity<List<PendingResidentApplicationResponse>>
            getPendingApplications(Authentication authentication) {

        User manager = getAuthenticatedManager(authentication);

        List<PendingResidentApplicationResponse> applications =
                residentApprovalService.getPendingApplications(
                        manager.getId()
                );

        return ResponseEntity.ok(applications);
    }

    // ==========================================
    // APPROVE RESIDENT APPLICATION
    // ==========================================

    @PutMapping("/{applicationId}/approve")
    public ResponseEntity<Map<String, String>> approveApplication(
            @PathVariable Long applicationId,
            Authentication authentication) {

        User manager = getAuthenticatedManager(authentication);

        String message = residentApprovalService.approveApplication(
                applicationId,
                manager.getId()
        );

        return ResponseEntity.ok(
                Map.of("message", message)
        );
    }

    // ==========================================
    // REJECT RESIDENT APPLICATION
    // ==========================================

    @PutMapping("/{applicationId}/reject")
    public ResponseEntity<Map<String, String>> rejectApplication(
            @PathVariable Long applicationId,
            Authentication authentication) {

        User manager = getAuthenticatedManager(authentication);

        String message = residentApprovalService.rejectApplication(
                applicationId,
                manager.getId()
        );

        return ResponseEntity.ok(
                Map.of("message", message)
        );
    }
}