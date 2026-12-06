package com.fixora.dto;

public class ResidentRegistrationResponse {

    private Long residentId;
    private String firstName;
    private String lastName;
    private String username;
    private String email;
    private String role;

    private Long propertyId;
    private Long unitId;

    private String applicationStatus;
    private String message;

    public ResidentRegistrationResponse() {
    }

    public ResidentRegistrationResponse(
            Long residentId,
            String firstName,
            String lastName,
            String username,
            String email,
            String role,
            Long propertyId,
            Long unitId,
            String applicationStatus,
            String message) {

        this.residentId = residentId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.username = username;
        this.email = email;
        this.role = role;
        this.propertyId = propertyId;
        this.unitId = unitId;
        this.applicationStatus = applicationStatus;
        this.message = message;
    }

    public Long getResidentId() {
        return residentId;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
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

    public Long getUnitId() {
        return unitId;
    }

    public String getApplicationStatus() {
        return applicationStatus;
    }

    public String getMessage() {
        return message;
    }
}