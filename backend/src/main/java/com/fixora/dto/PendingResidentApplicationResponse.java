package com.fixora.dto;

public class PendingResidentApplicationResponse {

    private Long applicationId;

    private Long residentId;
    private String firstName;
    private String lastName;
    private String username;
    private String email;
    private String phone;

    private Long propertyId;
    private String propertyName;

    private Long unitId;
    private String unitNumber;

    private String applicationStatus;

    public PendingResidentApplicationResponse() {
    }

    public PendingResidentApplicationResponse(
            Long applicationId,
            Long residentId,
            String firstName,
            String lastName,
            String username,
            String email,
            String phone,
            Long propertyId,
            String propertyName,
            Long unitId,
            String unitNumber,
            String applicationStatus) {

        this.applicationId = applicationId;
        this.residentId = residentId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.username = username;
        this.email = email;
        this.phone = phone;
        this.propertyId = propertyId;
        this.propertyName = propertyName;
        this.unitId = unitId;
        this.unitNumber = unitNumber;
        this.applicationStatus = applicationStatus;
    }

    public Long getApplicationId() {
        return applicationId;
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

    public String getPhone() {
        return phone;
    }

    public Long getPropertyId() {
        return propertyId;
    }

    public String getPropertyName() {
        return propertyName;
    }

    public Long getUnitId() {
        return unitId;
    }

    public String getUnitNumber() {
        return unitNumber;
    }

    public String getApplicationStatus() {
        return applicationStatus;
    }
}