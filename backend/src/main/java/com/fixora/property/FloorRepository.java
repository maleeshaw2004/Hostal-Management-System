package com.fixora.property;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FloorRepository extends JpaRepository<Floor, Long> {

    // Find all floors belonging to a building
    List<Floor> findByBuildingId(Long buildingId);

    // Check whether floor number already exists in a building
    boolean existsByBuildingIdAndFloorNumber(
            Long buildingId,
            Integer floorNumber
    );
}