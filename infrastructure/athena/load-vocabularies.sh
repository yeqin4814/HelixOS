#!/bin/bash

# ==============================================================================
# Helix OS - OHDSI Athena Vocabulary Loader
# ==============================================================================
# This script automates loading the standard OHDSI Athena vocabulary CSV files
# into the Dockerized PostgreSQL instance (athena_postgres).
# 
# Usage:
#   1. Download your chosen vocabularies from https://athena.ohdsi.org
#   2. Place the downloaded ZIP file into the `data/` directory (or extract it)
#   3. Run: ./load-vocabularies.sh ./data/vocabularies.zip
# ==============================================================================

set -e

DB_CONTAINER="athena_postgres"
DB_USER="ohdsi"
DB_NAME="athena_cdm_v5"

# Define the expected vocabulary tables in loading order
TABLES=(
  "DRUG_STRENGTH"
  "CONCEPT"
  "CONCEPT_RELATIONSHIP"
  "CONCEPT_ANCESTOR"
  "CONCEPT_SYNONYM"
  "VOCABULARY"
  "RELATIONSHIP"
  "CONCEPT_CLASS"
  "DOMAIN"
)

if [ -z "$1" ]; then
  echo "Usage: $0 <path_to_vocabulary_zip_or_extracted_folder>"
  exit 1
fi

INPUT_PATH="$1"
TEMP_DIR="./tmp_vocab"

# 1. Prepare Data Directory
echo "[1/4] Preparing data directory..."
rm -rf "$TEMP_DIR"
mkdir -p "$TEMP_DIR"

if [[ "$INPUT_PATH" == *.zip ]]; then
  echo "      Unzipping $INPUT_PATH..."
  unzip -q "$INPUT_PATH" -d "$TEMP_DIR"
elif [ -d "$INPUT_PATH" ]; then
  echo "      Copying extracted files from $INPUT_PATH..."
  cp "$INPUT_PATH"/*.csv "$TEMP_DIR"/ 2>/dev/null || true
else
  echo "Error: Input must be a ZIP file or a directory containing the CSV files."
  exit 1
fi

# 2. Handle CPT4 (If Present)
if [ -f "$TEMP_DIR/cpt4.jar" ]; then
  echo ""
  echo "⚠️  CPT4 Vocabulary Detected! ⚠️"
  echo "If you selected CPT4, you must run the CPT4 jar to generate the full CONCEPT.csv."
  echo "You will need a UMLS API key."
  echo "Please run: cd $TEMP_DIR && java -jar cpt4.jar 5 && cd .."
  echo "Press Enter to continue once you've generated the CPT4 concepts, or press Ctrl+C to abort."
  read
fi

# 3. Verify Container is Running
if [ ! "$(docker ps -q -f name=$DB_CONTAINER)" ]; then
    echo "Error: Docker container '$DB_CONTAINER' is not running."
    echo "Please start the infrastructure first with: docker compose up -d"
    exit 1
fi

# 4. Load Data into PostgreSQL
echo "[2/4] Truncating existing vocabulary tables..."
for TABLE in "${TABLES[@]}"; do
  # Athena migrations prefix tables or create them in 'public'
  # We use IF EXISTS to avoid errors if the schema isn't fully migrated yet
  docker exec -i "$DB_CONTAINER" psql -U "$DB_USER" -d "$DB_NAME" -c "TRUNCATE TABLE $TABLE CASCADE;" 2>/dev/null || true
done


echo "[3/4] Loading mapping data. This may take a while depending on vocabulary size (5-20+ minutes)..."

for TABLE in "${TABLES[@]}"; do
  CSV_FILE="$TEMP_DIR/${TABLE}.csv"
  
  if [ -f "$CSV_FILE" ]; then
    echo "      Loading $TABLE..."
    # The CSV from Athena usually has headers and uses tabs
    docker exec -i "$DB_CONTAINER" psql -U "$DB_USER" -d "$DB_NAME" -c \
      "\\copy $TABLE FROM STDIN WITH DELIMITER E'\t' CSV HEADER QUOTE E'\b' NULL '';" < "$CSV_FILE"
  else
    echo "      Skipping $TABLE (File not found in bundle)"
  fi
done

echo "[4/4] Cleaning up temp files..."
rm -rf "$TEMP_DIR"

echo "=============================================================================="
echo "✅ Vocabulary load complete!"
echo "Please restart the Athena App container so Solr indexes the new data:"
echo "   docker compose restart athena-app"
echo "=============================================================================="
