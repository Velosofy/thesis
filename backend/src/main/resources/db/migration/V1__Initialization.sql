CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS esp_data
(
    id                      VARCHAR(255) NOT NULL PRIMARY KEY default uuid_generate_v4(),
    timestamp               BIGINT,
    vibration               DECIMAL,
    imputed_vibration       DECIMAL,
    carbon_monoxide         DECIMAL,
    imputed_carbon_monoxide DECIMAL,
    created_at              TIMESTAMP WITHOUT TIME ZONE
);
