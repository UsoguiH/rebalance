#!/bin/bash
# Makes everything in src/front/art again: tools/intro/make.sh work_dir fonts_dir   (about 25 minutes on four cores)
# Needs g++ with OpenMP, ffmpeg with x264 and VP9, Python with numpy, scipy, opencv, pillow.
# fonts_dir holds big.ttf (Big Shoulders 800), thin.ttf, bold.ttf (Barlow Condensed 500, 700), fell.ttf, fell-i.ttf (IM Fell English), note.ttf (Reenie Beanie).
set -e
T=$(cd "$(dirname "$0")" && pwd); W=$(realpath -m "$1"); F=$(realpath "$2"); ART=$T/../../src/front/art; mkdir -p "$W"/{snd,fin,mt,mw,cut}; cd "$W"
python3 "$T/oda.py" oda.bin; python3 "$T/dial.py" "$F" dial.rgb; python3 "$T/score.py" snd
g++ -O3 -march=native -ffast-math -fopenmp -o scene "$T/scene.cpp"; g++ -O3 -march=native -ffast-math -fopenmp -o board "$T/board.cpp"
shots() { list=$1; out=$2; shift 2; while read -r n rest; do [ -s "$out/$n.f32" ] || ./scene out="$out/$n.f32" "$@" $rest > "$out/$n.txt"; done < "$list"; }
shots "$T/film.txt" fin w=648 h=720 n=14 mode=film
shots "$T/menu_wide.txt" mw mode=wide w=1360 h=764 n=11 cy=1.25 cz=-1.35 ty=.935 f=3.7 shift=-.72
shots "$T/menu_tall.txt" mt mode=tall w=660 h=1430 n=11 cy=1.62 cz=-1.25 ty=1.13 f=2.02
./board board.f32 boardm.f32 1300 12 > board.txt; python3 "$T/chart.py" "$F" chart.jpg; python3 "$T/plates.py" . "$ART"
for a in "0 87" "87 174" "174 261" "261 348"; do python3 "$T/film.py" fin snd "$F" cut $a & done; wait
IN="-f rawvideo -pix_fmt rgb24 -s 720x960 -r 30 -i - -i snd/film.wav"
cat cut/part*.rgb | ffmpeg -v error -y $IN -c:v libx264 -preset medium -crf 27 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart -shortest "$ART/intro.mp4"
cat cut/part*.rgb | ffmpeg -v error -y $IN -c:v libvpx-vp9 -crf 40 -b:v 0 -row-mt 1 -threads 4 -cpu-used 4 -pix_fmt yuv420p -c:a libopus -b:a 112k -shortest "$ART/intro.webm"
cp snd/loop.mp3 "$ART/"
