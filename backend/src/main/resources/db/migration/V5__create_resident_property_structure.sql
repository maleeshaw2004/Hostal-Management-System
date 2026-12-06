-- 1. BUILDINGS TABLE
CREATE TABLE buildings (
    id BIGSERIAL PRIMARY KEY,
    property_id BIGINT NOT NULL,
    building_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_building_property
        FOREIGN KEY (property_id)
        REFERENCES properties(id)
        ON DELETE CASCADE
);


-- 2. FLOORS TABLE
CREATE TABLE floors (
    id BIGSERIAL PRIMARY KEY,
    building_id BIGINT NOT NULL,
    floor_name VARCHAR(50) NOT NULL,
    floor_number INTEGER NOT NULL,

    CONSTRAINT fk_floor_building
        FOREIGN KEY (building_id)
        REFERENCES buildings(id)
        ON DELETE CASCADE
);


-- 3. UNITS TABLE
CREATE TABLE units (
    id BIGSERIAL PRIMARY KEY,
    floor_id BIGINT NOT NULL,
    unit_number VARCHAR(50) NOT NULL,
    unit_type VARCHAR(50),

    CONSTRAINT fk_unit_floor
        FOREIGN KEY (floor_id)
        REFERENCES floors(id)
        ON DELETE CASCADE
);


-- 4. RESIDENT PROPERTY TABLE
CREATE TABLE resident_property (
    id BIGSERIAL PRIMARY KEY,
    resident_id BIGINT NOT NULL,
    property_id BIGINT NOT NULL,
    unit_id BIGINT NOT NULL,

    application_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_resident_property_user
        FOREIGN KEY (resident_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_resident_property_property
        FOREIGN KEY (property_id)
        REFERENCES properties(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_resident_property_unit
        FOREIGN KEY (unit_id)
        REFERENCES units(id)
        ON DELETE CASCADE,

    CONSTRAINT uk_resident_property_unit
        UNIQUE (resident_id, property_id, unit_id),

    CONSTRAINT chk_resident_application_status
        CHECK (
            application_status IN (
                'PENDING',
                'APPROVED',
                'REJECTED'
            )
        )
);


-- 5. INDEXES
CREATE INDEX idx_buildings_property
ON buildings(property_id);

CREATE INDEX idx_floors_building
ON floors(building_id);

CREATE INDEX idx_units_floor
ON units(floor_id);

CREATE INDEX idx_resident_property_resident
ON resident_property(resident_id);

CREATE INDEX idx_resident_property_property
ON resident_property(property_id);