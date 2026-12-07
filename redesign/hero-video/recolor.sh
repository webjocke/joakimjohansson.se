#!/bin/bash
# Repaint the blue wall of a locked-off clip in a new colour, with clean edges.
#
#   recolor.sh <in.mp4> <out.mov> <work-dir> <target.cube> <matte-strict.cube> <matte-loose.cube> [grow] [soften]
#
# How it works:
#   1. A matte says how much of each pixel is wall. Around him the strict matte is used (it leaves
#      his black overshirt alone), everywhere else the loose one (it also takes the wall in shadow).
#   2. A clean wall plate is made once by spreading the wall colour in under everything else.
#   3. The plate is repainted, and the difference between new and old plate is the correction.
#   4. Every frame gets that correction added, scaled by the matte. A pixel that is half wall and
#      half hair gets half the correction, which is what keeps a dark outline from forming.
set -euo pipefail

in="$1"; out="$2"; work="$3"; target="$4"; strict="$5"; loose="$6"
grow="${7:-1}"; soften="${8:-1.2}"
mkdir -p "$work"

w=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$in")
h=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=p=0 "$in")

# Box around him (and the laptop), as fractions of the frame, where the strict matte applies.
bx=$((w * 34 / 100)); by=$((h * 36 / 100)); bw=$((w * 32 / 100)); bh=$((h - by))
ffmpeg -v error -y -f lavfi -i "color=black:s=${w}x${h},format=gray,drawbox=x=${bx}:y=${by}:w=${bw}:h=${bh}:color=white:t=fill,gblur=sigma=$((w / 160))" -frames:v 1 "$work/box.png"

matte="[m0]split[ms][ml];[ms]lut3d=file='${strict}':interp=tetrahedral[s];[ml]lut3d=file='${loose}':interp=tetrahedral[l];[box]format=gbrp16le[b3];[l][s][b3]maskedmerge"

# Steps 2 and 3: plate and correction from one frame early in the clip.
sigma=$((w / 40))
ffmpeg -v error -y -ss 1 -i "$in" -i "$work/box.png" -filter_complex "
  [0:v]format=gbrp16le,split=3[f1][f2][m0];[1:v]format=gray[box];
  ${matte},split[ma][mb];
  [f1][ma]blend=all_mode=multiply,gblur=sigma=${sigma}:steps=3[num];
  [mb]gblur=sigma=${sigma}:steps=3[den];
  [num][den]blend=all_mode=divide,split[p1][p2];
  [p1]lut3d=file='${target}':interp=tetrahedral[np];
  [np][p2]blend=all_mode=grainextract[delta];
  [f2]nullsink" -map "[delta]" -frames:v 1 -pix_fmt rgb48be "$work/delta.png"

# Step 4: every frame.
erode=""; i=0; while [ "$i" -lt "$grow" ]; do erode="${erode}dilation,"; i=$((i + 1)); done
ffmpeg -v error -y -i "$in" -i "$work/box.png" -loop 1 -i "$work/delta.png" -filter_complex "
  [0:v]format=gbrp16le,split=3[f1][f2][m0];[1:v]format=gray[box];[2:v]format=gbrp16le[delta];
  ${matte},${erode}gblur=sigma=${soften}[wgt];
  [f1][delta]blend=all_mode=grainmerge:shortest=1[shift];
  [f2][shift][wgt]maskedmerge,format=yuv444p10le" -an -c:v prores_ks -profile:v 4 -pix_fmt yuv444p10le "$out"
echo "wrote $out"
