#!/bin/bash
# usage (run from repo root): bash engine/brand_finish.sh film.mp4 mix.m4a final.mp4 "title text"
set -e
( cd engine && node brand_overlay.mjs "${4:-అర్ధరాత్రి 2 గంటల మిస్టరీ!}" ../overlay.png )
ffmpeg -y -v error -i "$1" -i overlay.png -i "$2" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v]" -map "[v]" -map 2:a -c:v libx264 -preset veryfast -crf 18 -c:a aac -b:a 160k -shortest "$3"
echo done "$3"
