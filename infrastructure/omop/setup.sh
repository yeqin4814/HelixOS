#!/bin/bash
set -e

DB_CONTAINER="athena_postgres"
DB_USER="ohdsi"
DB_NAME="omop_target"
STAGING_DB="omop_staging"

cd "$(dirname "$0")"

# 1. Create Databases
echo "Creating databases $DB_NAME and $STAGING_DB..."
docker exec -i "$DB_CONTAINER" psql -U "$DB_USER" -d postgres -c "DROP DATABASE IF EXISTS $DB_NAME;"
docker exec -i "$DB_CONTAINER" psql -U "$DB_USER" -d postgres -c "CREATE DATABASE $DB_NAME;"

docker exec -i "$DB_CONTAINER" psql -U "$DB_USER" -d postgres -c "DROP DATABASE IF EXISTS $STAGING_DB;"
docker exec -i "$DB_CONTAINER" psql -U "$DB_USER" -d postgres -c "CREATE DATABASE $STAGING_DB;"

# 2. Modify DDLs for PostgreSQL (Replacing @cdmDatabaseSchema with public)
echo "Processing OMOP DDLs..."
sed 's/@cdmDatabaseSchema/public/g' OMOPCDM_postgresql_5.4_ddl.sql > OMOP_ddl_processed.sql
sed 's/@cdmDatabaseSchema/public/g' OMOPCDM_postgresql_5.4_primary_keys.sql > OMOP_pk_processed.sql
sed 's/@cdmDatabaseSchema/public/g' OMOPCDM_postgresql_5.4_constraints.sql > OMOP_constraints_processed.sql
sed 's/@cdmDatabaseSchema/public/g' OMOPCDM_postgresql_5.4_indices.sql > OMOP_indices_processed.sql

# 3. Load OMOP DDLs into omop_target
echo "Loading OMOP DDLs into $DB_NAME..."
docker exec -i "$DB_CONTAINER" psql -U "$DB_USER" -d "$DB_NAME" < OMOP_ddl_processed.sql
docker exec -i "$DB_CONTAINER" psql -U "$DB_USER" -d "$DB_NAME" < OMOP_pk_processed.sql
# Skipping constraints for now to allow partial mapping testing without strict FKs dropping failures.

# 4. Create Helix Lineage & Rationale Tracking Tables
echo "Creating Helix Lineage extensions in $DB_NAME..."
docker exec -i "$DB_CONTAINER" psql -U "$DB_USER" -d "$DB_NAME" << 'EOF'

CREATE SCHEMA IF NOT EXISTS helix;

-- Track mapping rationale
CREATE TABLE helix.concept_rationale (
    rationale_id SERIAL PRIMARY KEY,
    source_code VARCHAR(255) NOT NULL,
    source_vocabulary VARCHAR(50) NOT NULL,
    target_concept_id INT NOT NULL,
    confidence_score NUMERIC(5,4),
    agent_version_hash VARCHAR(64),
    llm_rationale TEXT,
    themis_domain_routing VARCHAR(50),
    hitl_status VARCHAR(20) DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED, ESCALATED
    approved_by VARCHAR(50),
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Generalized Extension for Record-level Lineage (Links mapped OMOP row back to staging)
CREATE TABLE helix.record_provenance (
    provenance_id SERIAL PRIMARY KEY,
    omop_table VARCHAR(50) NOT NULL,
    omop_row_id BIGINT NOT NULL, -- Generic ID (person_id, condition_occurrence_id, etc)
    staging_table VARCHAR(50) NOT NULL,
    staging_row_id VARCHAR(100) NOT NULL,
    conversion_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    task_id VARCHAR(100)
);

-- Allow SOURCE_TO_CONCEPT_MAP entries to link to a rationale
ALTER TABLE public.source_to_concept_map ADD COLUMN IF NOT EXISTS helix_rationale_id INT;

EOF

# 5. Create Staging Tables with Sample Data
echo "Creating staging data in $STAGING_DB..."
docker exec -i "$DB_CONTAINER" psql -U "$DB_USER" -d "$STAGING_DB" << 'EOF'

CREATE TABLE raw_patients (
    patient_identifier VARCHAR(50) PRIMARY KEY,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    dob DATE,
    gender VARCHAR(1),
    race VARCHAR(50)
);

CREATE TABLE raw_encounters (
    encounter_id VARCHAR(50) PRIMARY KEY,
    patient_ident VARCHAR(50),
    visit_date DATE,
    primary_diagnosis_code VARCHAR(20),
    primary_diagnosis_desc VARCHAR(255),
    lab_test_name VARCHAR(100),
    lab_result_value NUMERIC,
    lab_unit VARCHAR(50)
);

INSERT INTO raw_patients (patient_identifier, first_name, last_name, dob, gender, race) VALUES 
('PT001', 'John', 'Doe', '1980-05-15', 'M', 'White'),
('PT002', 'Jane', 'Smith', '1992-11-20', 'F', 'Asian'),
('PT003', 'Alice', 'Johnson', '1975-03-10', 'F', 'Black');

INSERT INTO raw_encounters (encounter_id, patient_ident, visit_date, primary_diagnosis_code, primary_diagnosis_desc, lab_test_name, lab_result_value, lab_unit) VALUES 
('E001', 'PT001', '2023-01-10', 'E11.9', 'Type 2 diabetes mellitus without complications', 'Hemoglobin A1c', 7.2, '%'),
('E002', 'PT001', '2023-06-15', 'I10', 'Essential (primary) hypertension', 'Systolic Blood Pressure', 145, 'mmHg'),
('E003', 'PT002', '2023-02-20', 'J45.909', 'Unspecified asthma, uncomplicated', 'FEV1', 2.1, 'L'),
('E004', 'PT003', '2023-03-05', 'E78.5', 'Hyperlipidemia, unspecified', 'Total Cholesterol', 240, 'mg/dL');

EOF

echo "OMOP and Staging backends initialized!"

