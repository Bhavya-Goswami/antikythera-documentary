#!/bin/sh
# Mux: video frames + final_sound.wav -> final MP4 (1080x1920, 9:16, 30fps, H.264+AAC)
set -e
cd "$(dirname "$0")/.."
ffmpeg -y -framerate 30 -i 'render/frames/frame_%05d.jpg' \
  -i 'render/audio/final_sound.wav' \
  -fps_mode cfr -video_size 1920x1080 -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p \
  -movflags +faststart -c:a aac -b:a 160k \
  'render/antikythera_mechanism.mp4'
echo "encoded: render/antikythera_mechanism.mp4"
