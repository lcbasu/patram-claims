#!/bin/bash
# Picture -> score -> captions -> mix. No voiceover. Needs Chrome, ffmpeg, node playwright (PW_FROM) and numpy.
set -e
cd "$(dirname "$0")"
PY=${PY:-python3}
node render.mjs film 30
$PY music.py out/music.wav
python3 srt.py
ffmpeg -y -loglevel error -i out/video.mp4 -i out/music.wav -filter_complex \
  "[1:a]loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/patram-claims-film-1080p.mp4
rm -f out/video.mp4 out/music.wav
ls -lh out/*.mp4 out/*.srt
