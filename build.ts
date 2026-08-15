import { copyFile, cp, mkdir, rm } from "node:fs/promises"
import { join } from "node:path"

const projectRoot = import.meta.dir
const outputDirectory = join(projectRoot, "dist")

await rm(outputDirectory, { recursive: true, force: true })

const result = await Bun.build({
  entrypoints: [join(projectRoot, "index.html")],
  outdir: outputDirectory,
  minify: true,
  sourcemap: "none",
  target: "browser",
  naming: {
    entry: "[dir]/[name].[ext]",
    chunk: "assets/[name]-[hash].[ext]",
    asset: "assets/[name]-[hash].[ext]",
  },
})

if (!result.success) {
  for (const log of result.logs) {
    console.error(log)
  }
  process.exit(1)
}

await mkdir(outputDirectory, { recursive: true })
await copyFile(join(projectRoot, "public", "robots.txt"), join(outputDirectory, "robots.txt"))
await cp(join(projectRoot, "public", "technologies"), join(outputDirectory, "technologies"), {
  recursive: true,
})

console.log("Built static site in dist/")
