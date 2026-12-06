package com.fixora.property;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BuildingRepository extends JpaRepository<Building, Long> {

    // Find all buildings belonging to a property
    List<Building> findByPropertyId(Long propertyId);

    // Check whether building name already exists in a property
    boolean existsByPropertyIdAndBuildingName(
            Long propertyId,
            String buildingName
    );
}