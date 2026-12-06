package com.fixora.controller;

import com.fixora.dto.RegisterRequest;
import com.fixora.dto.RegisterResponse;
import com.fixora.dto.LoginRequest;
import com.fixora.dto.LoginResponse;

import com.fixora.dto.ManagerRegistrationRequest;
import com.fixora.dto.ManagerRegistrationResponse;

import com.fixora.dto.ResidentRegistrationRequest;
import com.fixora.dto.ResidentRegistrationResponse;

import com.fixora.entity.User;
import com.fixora.service.UserService;
import com.fixora.security.JwtService;

import com.fixora.property.ManagerRegistrationService;
import com.fixora.resident.ResidentRegistrationService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final JwtService jwtService;

    private final ManagerRegistrationService managerRegistrationService;
    private final ResidentRegistrationService residentRegistrationService;

    public AuthController(
            UserService userService,
            JwtService jwtService,
            ManagerRegistrationService managerRegistrationService,
            ResidentRegistrationService residentRegistrationService) {

        this.userService = userService;
        this.jwtService = jwtService;
        this.managerRegistrationService = managerRegistrationService;
        this.residentRegistrationService = residentRegistrationService;
    }

    // ==========================================
    // 1. NORMAL USER REGISTRATION
    // ==========================================

    @PostMapping("/register")
    public RegisterResponse register(
            @RequestBody RegisterRequest request) {

        User user = new User();

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword());
        user.setPhone(request.getPhone());

        User savedUser = userService.registerUser(user);

        return new RegisterResponse(
                savedUser.getId(),
                savedUser.getFirstName(),
                savedUser.getLastName(),
                savedUser.getUsername(),
                savedUser.getEmail(),
                savedUser.getPhone(),
                "Registration successful!"
        );
    }

    // ==========================================
    // 2. COMMON USER LOGIN
    // ==========================================

    @PostMapping("/login")
    public LoginResponse login(
            @RequestBody LoginRequest request) {

        User user = userService.loginUser(request);

        String role = user.getRoles()
                .iterator()
                .next()
                .getRoleName();

        String token = jwtService.generateToken(user.getEmail());

        return new LoginResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getUsername(),
                user.getEmail(),
                role,
                token,
                "Login successful!"
        );
    }

    // ==========================================
    // 3. PROPERTY MANAGER REGISTRATION
    // ==========================================

    @PostMapping("/register/manager")
    public ManagerRegistrationResponse registerManager(
            @RequestBody ManagerRegistrationRequest request) {

        return managerRegistrationService.registerManager(request);
    }

    // ==========================================
    // 4. RESIDENT REGISTRATION
    // ==========================================

    @PostMapping("/register/resident")
    public ResidentRegistrationResponse registerResident(
            @RequestBody ResidentRegistrationRequest request) {

        return residentRegistrationService.registerResident(request);
    }
}