package com.fixora.dto;

public class MyPropertyResponse {

    private Long applicationId;

    private Long propertyId;
    private String propertyName;
    private String address;
    private String city;

    private Long buildingId;
    private String buildingName;

    private Long floorId;
    private String floorName;
    private Integer floorNumber;

    private Long unitId;
    private String unitNumber;
    private String unitType;

    private String applicationStatus;

    public MyPropertyResponse(
            Long applicationId,
            Long propertyId,
            String propertyName,
            String address,
            String city,
            Long buildingId,
            String buildingName,
            Long floorId,
            String floorName,
            Integer floorNumber,
            Long unitId,
            String unitNumber,
            String unitType,
            String applicationStatus) {

        this.applicationId = applicationId;
        this.propertyId = propertyId;
        this.propertyName = propertyName;
        this.address = address;
        this.city = city;
        this.buildingId = buildingId;
        this.buildingName = buildingName;
        this.floorId = floorId;
        this.floorName = floorName;
        this.floorNumber = floorNumber;
        this.unitId = unitId;
        this.unitNumber = unitNumber;
        this.unitType = unitType;
        this.applicationStatus = applicationStatus;
    }

    public Long getApplicationId() {
        return applicationId;
    }

    public Long getPropertyId() {
        return propertyId;
    }

    public String getPropertyName() {
        return propertyName;
    }

    public String getAddress() {
        return address;
    }

    public String getCity() {
        return city;
    }

    public Long getBuildingId() {
        return buildingId;
    }

    public String getBuildingName() {
        return buildingName;
    }

    public Long getFloorId() {
        return floorId;
    }

    public String getFloorName() {
        return floorName;
    }

    public Integer getFloorNumber() {
        return floorNumber;
    }

    public Long getUnitId() {
        return unitId;
    }

    public String getUnitNumber() {
        return unitNumber;
    }

    public String getUnitType() {
        return unitType;
    }

    public String getApplicationStatus() {
        return applicationStatus;
    }
}