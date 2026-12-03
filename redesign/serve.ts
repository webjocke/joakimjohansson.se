// Local preview server for one variant. Every HTML request rebuilds the
// variant first, so a browser reload always shows the current source.
//
//   bun redesign/serve.ts aurora 4101

import { join, normalize, sep } from "node:path"

const id = process.argv[2]
const port = Number(process.argv[3] ?? 4100)
if (!id) {
  console.error("Usage: bun redesign/serve.ts <variant> [port]")
  process.exit(1)
}
const dist = join(import.meta.dir, "sites", id, "dist")

let building: Promise<string> | null = null
function rebuild(): Promise<string> {
  // Requests that arrive during a build share it.
  building ??= (async () => {
    const proc = Bun.spawn(["bun", join(import.meta.dir, "build.ts"), id], { stdout: "pipe", stderr: "pipe" })
    const [out, err, code] = await Promise.all([
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
      proc.exited,
    ])
    building = null
    return code === 0 ? "" : `${out}\n${err}`
  })()
  return building
}

Bun.serve({
  port,
  async fetch(request) {
    let path = decodeURIComponent(new URL(request.url).pathname)
    if (path.endsWith("/")) path += "index.html"
    const file = normalize(join(dist, path))
    if (file !== dist && !file.startsWith(dist + sep)) return new Response("Forbidden", { status: 403 })

    if (file.endsWith(".html")) {
      const error = await rebuild()
      if (error) return new Response(`Build failed:\n${error}`, { status: 500 })
    }
    const asset = Bun.file(file)
    if (await asset.exists()) return new Response(asset)
    if (await Bun.file(join(file, "index.html")).exists()) {
      return Response.redirect(new URL(`${path}/`, request.url).toString(), 301)
    }
    return new Response("Not found", { status: 404 })
  },
})
console.log(`Serving ${id} on http://localhost:${port}/ (rebuilds on every page load)`)
