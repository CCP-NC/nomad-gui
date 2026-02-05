#!/bin/bash

URL="http://localhost:8000/nomad-oasis/gui/v2/config.js"
OUTPUT_DIR="public"
OUTPUT_FILE="${OUTPUT_DIR}/config.js"

# Fetch the config file and write it to the output path
echo "Fetching config from $URL..."
if curl -s -f "$URL" -o "$OUTPUT_FILE"; then
  echo "Config successfully written to $OUTPUT_FILE"
else
  echo "❌ Failed to fetch config from $URL"
  exit 1
fi

