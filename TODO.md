# Helix OS - CDO Operating System TODOs

## Data Connectors & Infrastructure

### OHDSI Athena Connector
- [ ] **Expand CPT4 Vocabulary**: Once the UMLS API key is approved and provided, run the CPT4 expansion utility.
  - **Command**: `java -Dumls-apikey=<UMLS_API_KEY> -jar cpt4.jar 5`
  - **Location**: Expands the `CONCEPT_CPT4.csv` into the full `CONCEPT.csv` payload.
  - **Follow-up**: After expansion, re-run the PostgreSQL data copy script to index into the `athena_cdm_v5` database, and trigger a Solr re-index so the CPT4 concepts appear in the Helix Search UI.

## Features & Enhancements
- [ ] *Add future tasks here...*
