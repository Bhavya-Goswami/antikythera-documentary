#!/bin/sh
# Extract keyframe previews from the final MP4
set -e
cd "$(dirname "$0")/.."
OUT='render/preview'
mkdir -p "$OUT"
for t in 0.5 3 6.5 10.5 13.5 18 22.5 27.5 32 36 42.5 48 53.5 58 64 68.5 75.5 80.5 85 86.8; do
  name=$(echo "$t" | tr '.' '_')
  ffmpeg -y -ss "$t" -i 'render/antikythera_mechanism.mp4' -frames:v 1 "$OUT/key_${name}.jpg" -loglevel error
  echo "wrote $OUT/key_${name}.jpg (t=$t)"
done
echo "previews done"
