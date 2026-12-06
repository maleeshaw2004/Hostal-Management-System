package com.fixora.service;

import com.fixora.entity.User;
import com.fixora.entity.Role;
import com.fixora.repository.UserRepository;
import com.fixora.repository.RoleRepository;
import com.fixora.dto.LoginRequest;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.authentication.BadCredentialsException;

import java.util.HashSet;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // =========================
    // USER REGISTRATION
    // =========================

    public User registerUser(User user) {

        // Check duplicate username (case-insensitive)
        if (userRepository.existsByUsernameIgnoreCase(user.getUsername())) {
            throw new RuntimeException("Username already taken!");
        }

        // Check duplicate email
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already registered!");
        }

        // Encrypt password
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // Get default role
        Role residentRole = roleRepository
                .findByRoleName("RESIDENT")
                .orElseThrow(() ->
                        new RuntimeException("RESIDENT role not found"));

        // Assign role
        user.setRoles(new HashSet<>());
        user.getRoles().add(residentRole);

        // Save user
        return userRepository.save(user);
    }

    // =========================
    // USER LOGIN
    // =========================

    public User loginUser(LoginRequest request) {

        // Case-sensitive username search
        User user = userRepository
                .findByUsername(request.getUsername())
                .orElseThrow(() ->
                        new BadCredentialsException(
                                "Invalid username or password"));

        // Check password
        boolean passwordMatches = passwordEncoder.matches(
                request.getPassword(),
                user.getPassword()
        );

        if (!passwordMatches) {
            throw new BadCredentialsException(
                    "Invalid username or password");
        }

        // Check account status
        if (!"ACTIVE".equalsIgnoreCase(user.getAccountStatus())) {
            throw new BadCredentialsException(
                    "Invalid username or password");
        }

        // Check whether account is enabled
        if (!Boolean.TRUE.equals(user.getIsActive())) {
            throw new BadCredentialsException(
                    "Invalid username or password");
        }

        return user;
    }
}