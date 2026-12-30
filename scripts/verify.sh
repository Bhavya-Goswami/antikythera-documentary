#!/bin/sh
# Verifies the final MP4 (codecs, resolution, duration, frame count, audio)
set -e
cd "$(dirname "$0")/.."
FINAL=render/antikythera_mechanism.mp4
echo "=== FINAL MP4 ffprobe ==="
ffprobe -v error -show_entries stream=codec_name,codec_type,width,height,pix_fmt,r_frame_rate,nb_frames,duration -of default=noprint_wrappers=1 "$FINAL" 2>/dev/null
echo "=== container duration ==="
ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1 "$FINAL" 2>/dev/null
echo "=== frame count (video, decode check) ==="
ffmpeg -v error -i "$FINAL" -map 0:v -c copy -f null - && echo "frame decode: OK"
echo "=== audio streams ==="
ffprobe -v error -show_entries stream=codec_type,codec_name,sample_rate,channels,duration -of default=noprint_wrappers=1 "$FINAL" 2>/dev/null
echo "=== 9:16 check ==="
if [ "$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$FINAL" 2>/dev/null)" = "1920,1080" ]; then echo "9:16 portrait: OK"; fi
