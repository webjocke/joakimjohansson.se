# Hero video

The v2 hero is a generated clip of Joakim typing at his desk, made with
Seedance 2.5 on Higgsfield. The model paints the wall ultramarine; these tools
repaint it dove blue and turn the clip into a seamless loop for
`variants/v2/static/`.

## Files

- `recolor.sh`: repaints the wall with clean edges around his hair and
  overshirt. The comment at its top explains how.
- `encode.sh`: makes the loop by dissolving the clip's last frames into its
  first ones, then writes H.264 and VP9 at 1080p and 720p and a WebP poster.
- `loopfind.ts`: finds two frames where he sits and moves the same, for a clip
  whose end does not match its start. It prints the cut to make.
- `luts/duvbla.cube`: the dove-blue wall colour.
- `luts/matte-strict.cube`, `luts/matte-loose.cube`: pick out the wall. The
  strict one is used around him, the loose one elsewhere.

`work/` and `out/` hold intermediate and output files and are ignored by Git.

The tools need Homebrew's `ffmpeg` (with `lut3d`, `xfade`, libx264 and
libvpx-vp9), `cwebp` from `webp`, and Bun.

## The live video

The live files are `hero-4-*`. Their source is Higgsfield job
`62737a08-06b2-4994-bc34-2f2b7b26e745`, a 1080p video edit of the earlier hero
that made Joakim look 29 and heavier: 1920×1080, 24 fps, 241 frames. Its end
does not match its start, so the loop is cut from frames 63 to 233.

```sh
cd redesign/hero-video
mkdir -p work
# Save the job's result from Higgsfield as work/raw.mp4.
./recolor.sh work/raw.mp4 work/duvbla.mov work luts/duvbla.cube luts/matte-strict.cube luts/matte-loose.cube 1 1.2
bun loopfind.ts work/raw.mp4 6 10 12
ffmpeg -v error -i work/duvbla.mov -vf "trim=start_frame=63:end_frame=233,setpts=PTS-STARTPTS" \
  -an -c:v prores_ks -profile:v 4 -pix_fmt yuv444p10le work/cut.mov
./encode.sh work/cut.mov out 12 22 32
```

A clip that already ends where it starts skips the `loopfind.ts` and `ffmpeg`
steps and goes straight to `./encode.sh work/duvbla.mov out 18 22 32`.

## Putting a new version on the site

1. Copy `out/hero-1080.mp4`, `out/hero-1080.webm` and `out/hero-poster.webp`
   to `variants/v2/static/` as `hero-<n>-1080.mp4`, `hero-<n>-1080.webm` and
   `hero-<n>-poster.webp`, with `<n>` one higher than now, and delete the old
   ones. The server sends no `Cache-Control` header, so a new name is what
   makes returning visitors load the new video.
2. Update the names in `variants/v2/render.ts` (the `<video>` element and the
   poster preload) and in `variants/v2/styles.css` (the `.hero__scene`
   background).
3. Run `bun run build`, check the page on a local server, and publish.
