package com.fixora.dto;

public class ManagerRegistrationResponse {

    private Long managerId;
    private String username;
    private String email;
    private String role;

    private Long propertyId;
    private String propertyName;
    private String propertyType;
    private String city;

    private String message;

    public ManagerRegistrationResponse() {
    }

    public ManagerRegistrationResponse(
            Long managerId,
            String username,
            String email,
            String role,
            Long propertyId,
            String propertyName,
            String propertyType,
            String city,
            String message) {

        this.managerId = managerId;
        this.username = username;
        this.email = email;
        this.role = role;
        this.propertyId = propertyId;
        this.propertyName = propertyName;
        this.propertyType = propertyType;
        this.city = city;
        this.message = message;
    }

    public Long getManagerId() {
        return managerId;
    }

    public String getUsername() {
        return username;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    public Long getPropertyId() {
        return propertyId;
    }

    public String getPropertyName() {
        return propertyName;
    }

    public String getPropertyType() {
        return propertyType;
    }

    public String getCity() {
        return city;
    }

    public String getMessage() {
        return message;
    }
}