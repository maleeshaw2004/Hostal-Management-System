package com.fixora.property;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ManagerPropertyRepository
        extends JpaRepository<ManagerProperty, Long> {

    // Find all properties belonging to a manager
    List<ManagerProperty> findByManagerId(Long managerId);

    // Check whether a manager is already linked to a property
    boolean existsByManagerIdAndPropertyId(
            Long managerId,
            Long propertyId
    );
}