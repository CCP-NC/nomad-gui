#!/usr/bin/env bash
# Temporary helper to install matterviz from a pinned git commit containing
# NMR tensor + quadrupolar coupling visualization (PRs #545 and #548, landed
# after matterviz 0.11.0). Remove once matterviz >= 0.12.0 is released on npm.
set -euo pipefail

MATTERVIZ_REPO="${MATTERVIZ_REPO:-https://github.com/janosh/matterviz.git}"
MATTERVIZ_REF="${MATTERVIZ_REF:-4d12848a78fc3602818cff26341a4e4e236b3b64}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

TMP_DIR="$(mktemp -d)"
cleanup() {
  rm -rf "${TMP_DIR}"
}
trap cleanup EXIT

echo "Building matterviz from ${MATTERVIZ_REPO} @ ${MATTERVIZ_REF}..."
git clone --filter=blob:none --no-checkout "${MATTERVIZ_REPO}" "${TMP_DIR}/matterviz"
git -C "${TMP_DIR}/matterviz" checkout "${MATTERVIZ_REF}"

if ! command -v pnpm >/dev/null 2>&1; then
  corepack enable
  corepack prepare pnpm@latest --activate
fi

(
  cd "${TMP_DIR}/matterviz"
  pnpm install --no-frozen-lockfile
  pnpm run package:dist
  pnpm pack --pack-destination "${TMP_DIR}/pkg"
)

TARBALL="$(ls "${TMP_DIR}/pkg"/matterviz-*.tgz | head -n 1)"
echo "Installing ${TARBALL} into ${PROJECT_DIR} (without modifying package.json)..."
(
  cd "${PROJECT_DIR}"
  npm install --no-save --legacy-peer-deps "${TARBALL}"
)
