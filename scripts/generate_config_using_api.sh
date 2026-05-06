#!/bin/bash

set -e

BASE_URL="http://localhost:8000/nomad-oasis/gui/v2"
OUTPUT_DIR="public"

fetch() {
  local name="$1"
  local url="${BASE_URL}/${name}"
  local out="${OUTPUT_DIR}/${name}"
  echo "Fetching ${name} from ${url}..."
  if curl -s -f "$url" -o "$out"; then
    echo "${name} successfully written to ${out}"
  else
    echo "❌ Failed to fetch ${name} from ${url}"
    exit 1
  fi
}

fetch config.js
fetch metainfo.js
