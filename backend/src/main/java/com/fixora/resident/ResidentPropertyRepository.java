package com.fixora.resident;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ResidentPropertyRepository
        extends JpaRepository<ResidentProperty, Long> {

    // Find all properties belonging to a resident
    List<ResidentProperty> findByResidentId(Long residentId);

    // Find residents belonging to a property
    List<ResidentProperty> findByPropertyId(Long propertyId);

    // Find pending applications for a property
    List<ResidentProperty> findByPropertyIdAndApplicationStatus(
            Long propertyId,
            String applicationStatus
    );

    // Check whether resident already registered for a unit
    boolean existsByResidentIdAndPropertyIdAndUnitId(
            Long residentId,
            Long propertyId,
            Long unitId
    );
}