# Helix OS - Athena Infrastructure

This directory contains the necessary components to run an independent instance of the **OHDSI Athena** vocabulary classification server alongside **Helix OS**.

## Phase 1: Local & Production Deployment

Because OHDSI Athena relies on a legacy Java 8/Maven ecosystem, Apache Solr, and heavily partitioned PostgreSQL tables, we have isolated its deployment into a containerized infrastructure stack.

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop) installed locally.

### Components
1. **`athena-postgres`**: A PostgreSQL 14 instance containing the required schema databases: `athena_db`, `athena_cdm_v4_5`, `athena_cdm_v5`, and `athena_cdm_v5_history`.
2. **`athena-solr`**: An Apache Solr 8.11 instance orchestrating standard concept searching and indexing.
3. **`athena-app`**: The OHDSI Athena Spring Boot application (built directly from the official [OHDSI/Athena](https://github.com/OHDSI/Athena) repository via multi-stage Dockerfile).

### Getting Started (Local Development)

1. Navigate to this directory:
   ```bash
   cd infrastructure/athena
   ```

2. Start the infrastructure:
   ```bash
   docker compose up -d --build
   ```
   *Note: The initial build will clone the OHDSI repository and compile the Java application against Maven. This may take several minutes.*

3. Access the Athena Interface locally at: [http://localhost:3010](http://localhost:3010)

### Incorporating Controlled Vocabularies

When the database spins up, the schemas will be created, but they will be **empty**. To query realistic controlled vocabularies:
1. Go to the official public [athena.ohdsi.org](https://athena.ohdsi.org), accept the respective EULAs (e.g., CPT4), and download your organization's required standardized vocabulary ZIP.
2. Run the provided automated ingestion script, pointing it to your downloaded ZIP:
   ```bash
   ./load-vocabularies.sh /path/to/downloaded-vocabulary.zip
   ```
3. The script will automatically parse, format, and `COPY` the billions of rows into the running PostgreSQL `athena_cdm_v5` schema.
4. Restart the `athena-app` container so Apache Solr recognizes and indexes the newly loaded concepts.

### Alignment with Helix OS Data Pipeline (Phase 4)

Once this local Athena orchestrator is running, `Helix OS` will dynamically connect to it via the upcoming `AthenaConnector` in `lib/connectors/`.

This ensures:
- The **Evidence Center** can formulate highly specific medical queries utilizing SNOMED/RxNorm standards.
- Production **Data Pipelines** can run OMOP code conversions rapidly against your private instance without hitting rate limits or exporting PHI.
