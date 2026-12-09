#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
mkdir -p "${SCRIPT_DIR}/pdf"

CHROME_BIN=""
for candidate in google-chrome chromium chromium-browser; do
  if command -v "${candidate}" >/dev/null 2>&1; then
    CHROME_BIN="${candidate}"
    break
  fi
done

if [[ -z "${CHROME_BIN}" ]]; then
  echo "No Chromium/Chrome binary found. Open index.html in a browser and click 'Print / PDF'." >&2
  exit 1
fi

"${CHROME_BIN}" --headless=new --disable-gpu --no-pdf-header-footer \
  --print-to-pdf="${SCRIPT_DIR}/pdf/cv.pdf" \
  "file://${SCRIPT_DIR}/index.html"

"${CHROME_BIN}" --headless=new --disable-gpu --no-pdf-header-footer \
  --print-to-pdf="${SCRIPT_DIR}/pdf/cv-de.pdf" \
  "file://${SCRIPT_DIR}/index-de.html"

echo "Generated pdf/cv.pdf and pdf/cv-de.pdf"
