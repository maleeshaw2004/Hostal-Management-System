package com.fixora.property;

import jakarta.persistence.*;

@Entity
@Table(
    name = "units",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_unit_floor_number",
            columnNames = {"floor_id", "unit_number"}
        )
    }
)
public class Unit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "floor_id", nullable = false)
    private Floor floor;

    @Column(name = "unit_number", nullable = false, length = 50)
    private String unitNumber;

    @Column(name = "unit_type", length = 50)
    private String unitType;

    public Unit() {
    }

    public Unit(Floor floor, String unitNumber, String unitType) {
        this.floor = floor;
        this.unitNumber = unitNumber;
        this.unitType = unitType;
    }

    public Long getId() {
        return id;
    }

    public Floor getFloor() {
        return floor;
    }

    public void setFloor(Floor floor) {
        this.floor = floor;
    }

    public String getUnitNumber() {
        return unitNumber;
    }

    public void setUnitNumber(String unitNumber) {
        this.unitNumber = unitNumber;
    }

    public String getUnitType() {
        return unitType;
    }

    public void setUnitType(String unitType) {
        this.unitType = unitType;
    }
}