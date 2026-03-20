#!/bin/bash

# Get full path to the project
PROJECT_DIR="$(pwd)"
NPM_PATH="$(which npm)"

if [ -z "$NPM_PATH" ]; then
    # Fallback to common path
    NPM_PATH="/usr/local/bin/npm"
fi

# Define the cron job: Run daily at midnight
CRON_JOB="0 0 * * * cd $PROJECT_DIR && $NPM_PATH run prd:sync >> $PROJECT_DIR/prd-sync.log 2>&1"

# Add to crontab if it doesn't already exist
(crontab -l 2>/dev/null | grep -Fv "prd:sync"; echo "$CRON_JOB") | crontab -

echo "✅ PRD Sync Cron Job successfully established."
echo "📅 Schedule: Daily at Midnight"
echo "📂 Project: $PROJECT_DIR"
echo "📝 Log: $PROJECT_DIR/prd-sync.log"
echo ""
echo "Current crontab entries:"
crontab -l | grep "prd:sync"
