// Find loop points in a locked-off clip: frames i < j where he looks and moves
// the same, so the clip can play from i to j and jump back to i. For each
// candidate it prints the cut to make and hand to encode.sh with the same fade.
//
//   bun loopfind.ts <clip> [min-seconds=6] [max-seconds=10] [fade-frames=12]
//
// It compares downscaled grey crops of two regions: him with the laptop, and
// his face, which is weighted higher because a mismatch there shows the most.

const [clip, minSeconds = "6", maxSeconds = "10", fadeFrames = "12"] = process.argv.slice(2)
if (!clip) throw new Error("usage: bun loopfind.ts <clip> [min-seconds] [max-seconds] [fade-frames]")

const fps = 24
const fade = Number(fadeFrames)
const minLength = Math.round(Number(minSeconds) * fps)
const maxLength = Math.round(Number(maxSeconds) * fps)

function readFrames(crop: string, w: number, h: number): Uint8Array[] {
  const vf = `crop=${crop},scale=${w}:${h}:flags=area,format=gray`
  const run = Bun.spawnSync(["ffmpeg", "-v", "error", "-i", clip, "-vf", vf, "-f", "rawvideo", "-"])
  if (run.exitCode !== 0) throw new Error(run.stderr.toString())
  const data = new Uint8Array(run.stdout)
  const size = w * h
  const out: Uint8Array[] = []
  for (let at = 0; at + size <= data.length; at += size) out.push(data.subarray(at, at + size))
  return out
}

// Crops as fractions of the frame, so the clip can be any resolution.
const person = readFrames("w=iw/3:h=ih*5/9:x=iw/3:y=ih*0.37", 128, 120)
const face = readFrames("w=iw*0.104:h=ih*0.185:x=iw*0.448:y=ih*0.407", 100, 100)
const count = person.length

function diff(a: Uint8Array, b: Uint8Array): number {
  let sum = 0
  for (let k = 0; k < a.length; k++) sum += Math.abs(a[k] - b[k])
  return sum / a.length
}

function medianStep(clipFrames: Uint8Array[]): number {
  const steps = clipFrames.slice(1).map((frame, k) => diff(clipFrames[k], frame))
  return steps.sort((a, b) => a - b)[Math.floor(steps.length / 2)]
}

console.log(
  `${count} frames. A normal step between neighbouring frames differs by ` +
    `person ${medianStep(person).toFixed(2)}, face ${medianStep(face).toFixed(2)}.`,
)

type Candidate = { i: number; j: number; person: number; face: number; score: number }
const candidates: Candidate[] = []
const half = fade / 2

// Score the frame pairs the crossfade blends, (j + k, i + k) around the jump,
// so a candidate whose motion differs during the fade scores worse too.
for (let i = half; i < count; i++) {
  for (let j = i + minLength; j <= Math.min(count - half, i + maxLength); j++) {
    let p = 0
    let f = 0
    for (let k = -half; k < half; k++) {
      p += diff(person[j + k], person[i + k])
      f += diff(face[j + k], face[i + k])
    }
    candidates.push({ i, j, person: p / fade, face: f / fade, score: (p + 1.5 * f) / fade })
  }
}

candidates.sort((a, b) => a.score - b.score)
const best: Candidate[] = []
for (const c of candidates) {
  if (best.some((b) => Math.abs(b.i - c.i) < 8 && Math.abs(b.j - c.j) < 8)) continue
  best.push(c)
  if (best.length === 8) break
}

for (const c of best) {
  console.log(
    `loop ${c.i}→${c.j}: ${c.j - c.i} frames (${((c.j - c.i) / fps).toFixed(2)} s), ` +
      `person ${c.person.toFixed(2)}, face ${c.face.toFixed(2)}; ` +
      `cut trim=start_frame=${c.i - half}:end_frame=${c.j + half}, then encode.sh with fade ${fade}`,
  )
}
