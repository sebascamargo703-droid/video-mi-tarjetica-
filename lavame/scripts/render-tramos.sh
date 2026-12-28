#!/usr/bin/env bash
# Render final en 3 tramos a la vez (en servidores sin GPU es más del doble de rápido) y los une sin recomprimir.
# uso: render-tramos.sh salida.mp4      (REMOTION_BROWSER = ruta de Chrome, opcional)
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out
N=$(python3 -c "import json;print(round(json.load(open('src/voice.json'))['duration']*30))")
A=$((N / 3)); B=$((N * 2 / 3))
i=0
for r in "0-$((A - 1))" "$A-$((B - 1))" "$B-$((N - 1))"; do
  i=$((i + 1))
  REMOTION_LOCAL_FONTS=1 ./node_modules/.bin/remotion render Lavame "out/tramo$i.mp4" --frames="$r" --muted --codec=h264 --crf=17 --gl=swangle --timeout=300000 --concurrency=2 ${REMOTION_BROWSER:+--browser-executable="$REMOTION_BROWSER"} > "out/tramo$i.log" 2>&1 &
done
wait
for k in 1 2 3; do echo "file 'tramo$k.mp4'"; done > out/tramos.txt
# mezcla con los mismos volúmenes de src/constants.ts
v() { sed -n "s/.*file: \"$1\", volume: \([0-9.]*\).*/\1/p" src/constants.ts; }
ffmpeg -loglevel error -y -f concat -safe 0 -i out/tramos.txt -i public/voz.mp3 -i public/musica.mp3 -i public/efectos.mp3 -filter_complex \
  "[1]aformat=channel_layouts=stereo,volume=$(v voz.mp3)[a];[2]volume=$(v musica.mp3)[b];[3]volume=$(v efectos.mp3)[c];[a][b][c]amix=inputs=3:normalize=0:duration=longest[m]" \
  -map 0:v -map "[m]" -c:v copy -c:a aac -b:a 256k "$1"
