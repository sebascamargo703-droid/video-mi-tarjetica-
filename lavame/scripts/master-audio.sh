#!/usr/bin/env bash
# Versión para publicar: volumen en -14 LUFS (TikTok / Instagram) e imagen a ~9 Mbps (el máster con grano pesa 200 MB).
# El máster de Remotion sale en BT.601 de rango completo: aquí se convierte de verdad a BT.709 para que el verde de marca no cambie.
# uso: master-audio.sh entrada.mp4 salida.mp4
set -euo pipefail
d=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of default=nk=1:nw=1 "$1")
m=$(ffmpeg -hide_banner -i "$1" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$m" | sed -n "s/.*\"$1\" : \"\(.*\)\".*/\1/p"; }
ffmpeg -loglevel error -y -i "$1" -t "$d" -c:v libx264 -preset medium -crf 21 -maxrate 9500k -bufsize 19M -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset)" -ar 48000 -c:a aac -b:a 192k -movflags +faststart "$2"
