#!/bin/bash
# Turn the repainted clip into a seamless loop and encode the web deliverables.
#
#   encode.sh <repainted.mov> <out-dir> [fade-frames] [h264-crf-1080] [vp9-crf-1080]
#
# The loop: the clip starts <fade> frames in, and its last <fade> frames dissolve into the
# first <fade> frames. The frame after the last one is then exactly the first one.
set -euo pipefail

in="$1"; out="$2"; fade="${3:-18}"; crf="${4:-22}"; vcrf="${5:-32}"
mkdir -p "$out"

frames=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$in")
length=$((frames - fade))
dur=$(awk -v f="$fade" 'BEGIN { printf "%.6f", f / 24 }')
offset=$(awk -v n="$length" -v f="$fade" 'BEGIN { printf "%.6f", (n - f) / 24 }')

master="$out/loop-master.mov"
ffmpeg -v error -y -i "$in" -filter_complex "
  [0:v]fps=24,split[a][b];
  [a]trim=start_frame=${fade}:end_frame=${frames},setpts=PTS-STARTPTS[main];
  [b]trim=start_frame=0:end_frame=${fade},setpts=PTS-STARTPTS[head];
  [main][head]xfade=transition=fade:duration=${dur}:offset=${offset}" \
  -an -c:v prores_ks -profile:v 4 -pix_fmt yuv444p10le -color_primaries bt709 -color_trc bt709 -colorspace bt709 "$master"

tags="-color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv"
h264() { # <scale-filter> <crf> <out>
  ffmpeg -v error -y -i "$master" -vf "${1}format=yuv420p" -an -r 24 -c:v libx264 -preset slower -crf "$2" \
    -profile:v high -level 4.1 -x264-params aq-mode=3 $tags -movflags +faststart "$3"
}
vp9() { # <scale-filter> <crf> <out>
  local log="$out/vp9-pass"
  ffmpeg -v error -y -i "$master" -vf "${1}format=yuv420p" -an -r 24 -c:v libvpx-vp9 -b:v 0 -crf "$2" \
    -row-mt 1 -deadline good -cpu-used 2 $tags -pass 1 -passlogfile "$log" -f null /dev/null
  ffmpeg -v error -y -i "$master" -vf "${1}format=yuv420p" -an -r 24 -c:v libvpx-vp9 -b:v 0 -crf "$2" \
    -row-mt 1 -deadline good -cpu-used 1 $tags -pass 2 -passlogfile "$log" "$3"
  rm -f "$log"-*.log
}

h264 "" "$crf" "$out/hero-1080.mp4"
vp9 "" "$vcrf" "$out/hero-1080.webm"
h264 "scale=1280:720:flags=lanczos," "$((crf + 1))" "$out/hero-720.mp4"
vp9 "scale=1280:720:flags=lanczos," "$((vcrf + 1))" "$out/hero-720.webm"

# This ffmpeg build has no WebP encoder, so the poster goes through cwebp.
ffmpeg -v error -y -i "$master" -frames:v 1 "$out/poster.png"
cwebp -quiet -q 82 -preset photo "$out/poster.png" -o "$out/hero-poster.webp"
cwebp -quiet -q 80 -preset photo -resize 1280 720 "$out/poster.png" -o "$out/hero-poster-720.webp"
rm -f "$out/poster.png"

for f in hero-1080.mp4 hero-1080.webm hero-720.mp4 hero-720.webm hero-poster.webp hero-poster-720.webp; do
  printf '%-22s %8s bytes  ' "$f" "$(stat -f%z "$out/$f")"
  ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 "$out/$f"
done
