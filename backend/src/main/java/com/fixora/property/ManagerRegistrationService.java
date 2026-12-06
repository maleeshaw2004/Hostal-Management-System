package com.fixora.property;

import com.fixora.dto.ManagerRegistrationRequest;
import com.fixora.dto.ManagerRegistrationResponse;
import com.fixora.entity.Role;
import com.fixora.entity.User;
import com.fixora.repository.RoleRepository;
import com.fixora.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

@Service
public class ManagerRegistrationService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PropertyRepository propertyRepository;
    private final ManagerPropertyRepository managerPropertyRepository;
    private final PasswordEncoder passwordEncoder;

    public ManagerRegistrationService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PropertyRepository propertyRepository,
            ManagerPropertyRepository managerPropertyRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.propertyRepository = propertyRepository;
        this.managerPropertyRepository = managerPropertyRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public ManagerRegistrationResponse registerManager(
            ManagerRegistrationRequest request) {

        // 1. Check duplicate username
        if (userRepository.existsByUsernameIgnoreCase(
                request.getUsername())) {
            throw new RuntimeException("Username already exists!");
        }

        // 2. Check duplicate email
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists!");
        }

        // 3. Get PROPERTY_MANAGER role
        Role managerRole = roleRepository.findByRoleName("PROPERTY_MANAGER")
                .orElseThrow(() ->
                        new RuntimeException("PROPERTY_MANAGER role not found!"));

        // 4. Create Manager account
        User manager = new User();

        manager.setFirstName(request.getFirstName());
        manager.setLastName(request.getLastName());
        manager.setUsername(request.getUsername());
        manager.setEmail(request.getEmail());
        manager.setPassword(
                passwordEncoder.encode(request.getPassword()));
        manager.setPhone(request.getPhone());

        manager.setIsActive(true);
        manager.setAccountStatus("ACTIVE");

        Set<Role> roles = new HashSet<>();
        roles.add(managerRole);
        manager.setRoles(roles);

        User savedManager = userRepository.save(manager);

        // 5. Create Property
        Property property = new Property();

        property.setPropertyName(request.getPropertyName());
        property.setPropertyType(request.getPropertyType());
        property.setAddress(request.getAddress());
        property.setCity(request.getCity());
        property.setDescription(request.getDescription());

        Property savedProperty = propertyRepository.save(property);

        // 6. Connect Manager with Property
        ManagerProperty managerProperty =
                new ManagerProperty(savedManager, savedProperty);

        managerPropertyRepository.save(managerProperty);

        // 7. Return response
        return new ManagerRegistrationResponse(
                savedManager.getId(),
                savedManager.getUsername(),
                savedManager.getEmail(),
                "PROPERTY_MANAGER",
                savedProperty.getId(),
                savedProperty.getPropertyName(),
                savedProperty.getPropertyType(),
                savedProperty.getCity(),
                "Manager registration successful!"
        );
    }
}