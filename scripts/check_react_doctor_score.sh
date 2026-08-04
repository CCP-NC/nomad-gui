#!/usr/bin/env bash
set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BIN="$DIR/../node_modules/.bin/react-doctor"

if [ ! -x "$BIN" ]; then
  BIN="npx react-doctor"
fi

TARGET_REF="origin/${CI_MERGE_REQUEST_TARGET_BRANCH_NAME:-develop}"
BASE_REF=$(git merge-base "$TARGET_REF" HEAD 2>/dev/null || echo "$TARGET_REF")

# Run react-doctor verbose line-scoped scan against common merge-base ancestor
$BIN --verbose --scope lines --base "$BASE_REF"

# Extract score integer
SCORE=$($BIN --scope lines --base "$BASE_REF" --score 2>/dev/null | tail -n 1 | tr -dc '0-9')

echo "----------------------------------------"
echo "React Doctor Health Score: ${SCORE} / 100"
echo "----------------------------------------"

if [ -n "$SCORE" ]; then
  if [ "$SCORE" -lt 60 ]; then
    echo "❌ ERROR: React Doctor score ($SCORE) is below the minimum threshold of 60."
    exit 1
  elif [ "$SCORE" -lt 85 ]; then
    echo "⚠️ WARNING: React Doctor score ($SCORE) is below the target threshold of 85."
    exit 0
  else
    echo "✅ SUCCESS: React Doctor score ($SCORE) meets target threshold of 85+."
    exit 0
  fi
fi
