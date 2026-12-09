#!/bin/bash
# Renders RG ekler PDF pages and OCRs them (Turkish). Output: data/ocr/txt/pNNN.txt
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TES="/c/Program Files/Tesseract-OCR/tesseract.exe"
mkdir -p "$ROOT/data/ocr/png" "$ROOT/data/ocr/txt"
node "$ROOT/tools/render.mjs" "$ROOT/data/raw/RG_20231013M1-1-1_ekler.pdf" "$ROOT/data/ocr/png" 1 349 300
for f in "$ROOT"/data/ocr/png/p*.png; do
  b=$(basename "$f" .png)
  [ -s "$ROOT/data/ocr/txt/$b.txt" ] && continue
  "$TES" "$f" "$ROOT/data/ocr/txt/$b" --tessdata-dir "$ROOT/tools/tessdata" -l tur --psm 6 2>/dev/null
done
echo DONE $(ls "$ROOT"/data/ocr/txt | wc -l)
