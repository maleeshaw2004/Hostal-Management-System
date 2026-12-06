-- =========================================
-- 1. PROPERTIES TABLE
-- =========================================

CREATE TABLE properties (
    id BIGSERIAL PRIMARY KEY,

    property_name VARCHAR(150) NOT NULL,

    property_type VARCHAR(50) NOT NULL,

    address TEXT NOT NULL,

    city VARCHAR(100) NOT NULL,

    description TEXT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- =========================================
-- 2. MANAGER - PROPERTY RELATIONSHIP
-- =========================================

CREATE TABLE customer_property (
    id BIGSERIAL PRIMARY KEY,

    manager_id BIGINT NOT NULL,

    property_id BIGINT NOT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_customer_property_manager
        FOREIGN KEY (manager_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_customer_property_property
        FOREIGN KEY (property_id)
        REFERENCES properties(id)
        ON DELETE CASCADE,

    CONSTRAINT uk_customer_property
        UNIQUE (manager_id, property_id)
);


-- =========================================
-- 3. INDEXES
-- =========================================

CREATE INDEX idx_customer_property_manager
ON customer_property(manager_id);

CREATE INDEX idx_customer_property_property
ON customer_property(property_id);