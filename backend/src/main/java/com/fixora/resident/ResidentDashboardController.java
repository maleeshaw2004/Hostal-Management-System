package com.fixora.resident;

import com.fixora.dto.MyPropertyResponse;
import com.fixora.entity.User;
import com.fixora.repository.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/resident/dashboard")
public class ResidentDashboardController {

    private final ResidentDashboardService residentDashboardService;
    private final UserRepository userRepository;

    public ResidentDashboardController(
            ResidentDashboardService residentDashboardService,
            UserRepository userRepository) {

        this.residentDashboardService = residentDashboardService;
        this.userRepository = userRepository;
    }

    @GetMapping("/my-properties")
    public ResponseEntity<List<MyPropertyResponse>> getMyProperties(
            Authentication authentication) {

        User resident = (User) authentication.getPrincipal();

        boolean isResident = resident.getRoles().stream()
                .anyMatch(role ->
                        "RESIDENT".equals(role.getRoleName()));

        if (!isResident) {
            throw new RuntimeException(
                    "Only Residents can access this information!");
        }

        List<MyPropertyResponse> properties =
                residentDashboardService.getMyProperties(resident.getId());

        return ResponseEntity.ok(properties);
    }
}