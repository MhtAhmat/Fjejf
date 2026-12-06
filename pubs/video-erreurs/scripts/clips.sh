#!/usr/bin/env bash
# Découpe les clips IA, applique un léger étalonnage chaud, passe en 1080x1920 à 30 i/s.
# Usage : bash scripts/clips.sh
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=sources/clips-ia.mp4
OUT=public/clips
mkdir -p "$OUT"
GRADE="eq=contrast=1.06:saturation=1.07:gamma=0.98,colorbalance=rs=0.04:gs=0.01:bs=-0.05:rm=0.03:bm=-0.04:rh=0.02:bh=-0.03,vignette=PI/6"
# nom  début  durée-source  facteur-de-ralenti
coupe () {
  ffmpeg -loglevel error -y -ss "$2" -t "$3" -i "$SRC" -an \
    -vf "setpts=$4*PTS,scale=1080:1920:flags=lanczos,$GRADE,fps=30,format=yuv420p" \
    -c:v libx264 -preset slow -crf 16 "$OUT/$1.mp4"
  echo "ok $1"
}
coupe e1-prof        1.2   5.5   1.0    # clip1 : le professeur face caméra
coupe e2-tableau    11.0   4.9   1.0    # clip2 : il écrit le chiffre 1
coupe e3-eleve      22.7   4.1   1.0    # clip3 : l'élève stressé
coupe e3-horloge    20.0   1.6   1.25   # clip3 : l'horloge (légèrement ralentie)
coupe e4-prof        6.2   3.6   1.0    # clip1 réutilisé (bras croisés), zoom dans Remotion
coupe e5-pointe     32.5   2.8   1.0    # clip4 : il sourit et pointe la caméra
