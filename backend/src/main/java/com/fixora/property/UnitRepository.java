package com.fixora.property;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UnitRepository extends JpaRepository<Unit, Long> {

    // Find all units belonging to a floor
    List<Unit> findByFloorId(Long floorId);

    // Check whether unit number already exists in a floor
    boolean existsByFloorIdAndUnitNumber(
            Long floorId,
            String unitNumber
    );
}
