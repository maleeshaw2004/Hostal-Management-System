package com.fixora.resident;

import com.fixora.dto.MyPropertyResponse;
import com.fixora.property.Building;
import com.fixora.property.Floor;
import com.fixora.property.Property;
import com.fixora.property.Unit;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ResidentDashboardService {

    private final ResidentPropertyRepository residentPropertyRepository;

    public ResidentDashboardService(
            ResidentPropertyRepository residentPropertyRepository) {

        this.residentPropertyRepository = residentPropertyRepository;
    }

    @Transactional(readOnly = true)
    public List<MyPropertyResponse> getMyProperties(Long residentId) {

        List<ResidentProperty> residentProperties =
                residentPropertyRepository.findByResidentId(residentId);

        return residentProperties.stream()

                .filter(application ->
                        "APPROVED".equals(application.getApplicationStatus()))

                .map(application -> {

                    Property property = application.getProperty();

                    Unit unit = application.getUnit();
                    Floor floor = unit.getFloor();
                    Building building = floor.getBuilding();

                    return new MyPropertyResponse(
                            application.getId(),

                            property.getId(),
                            property.getPropertyName(),
                            property.getAddress(),
                            property.getCity(),

                            building.getId(),
                            building.getBuildingName(),

                            floor.getId(),
                            floor.getFloorName(),
                            floor.getFloorNumber(),

                            unit.getId(),
                            unit.getUnitNumber(),
                            unit.getUnitType(),

                            application.getApplicationStatus()
                    );
                })
                .toList();
    }
}