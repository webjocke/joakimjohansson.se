// Builds one or more redesign variants into redesign/sites/<variant>/dist.
//
//   bun redesign/build.ts                 # all variants, preview mode
//   bun redesign/build.ts aurora          # one variant
//   bun redesign/build.ts aurora --production --origin=https://joakimjohansson.se
//
// Preview builds (the default) carry noindex and a robots.txt that blocks
// crawlers, because the test sites duplicate the real one.

import { cp, mkdir, rm, writeFile } from "node:fs/promises"
import { existsSync } from "node:fs"
import { basename, dirname, join, relative } from "node:path"
import { createContext, langs, pagePath, pages, renderDocument, type Variant } from "./shared/site.ts"

export const variantSites = {
  aurora: "joakim-aurora",
  terminal: "joakim-terminal",
  orchestra: "joakim-orchestra",
  v2: "joakim-v2",
} as const
export type VariantId = keyof typeof variantSites

const root = import.meta.dir
const args = process.argv.slice(2)
const flags = new Map(
  args.filter((a) => a.startsWith("--")).map((a) => {
    const [key, value = "true"] = a.slice(2).split("=")
    return [key, value] as const
  }),
)
const requested = args.filter((a) => !a.startsWith("--"))
const unknown = requested.filter((id) => !(id in variantSites))
if (unknown.length > 0) {
  console.error(`Unknown variant: ${unknown.join(", ")}. Known: ${Object.keys(variantSites).join(", ")}`)
  process.exit(1)
}
const ids = (requested.length > 0 ? requested : Object.keys(variantSites)) as VariantId[]
const preview = !flags.has("production")

const fontsCss = await Bun.file(join(root, "shared", "fonts.css")).text()
const fontFiles = [...fontsCss.matchAll(/url\("\/static\/fonts\/([^"]+)"\)/g)].map(([, file]) => {
  const matches = new Bun.Glob(`node_modules/@fontsource*/*/files/${file}`).scanSync({ cwd: join(root, "..") })
  const [first] = [...matches]
  if (!first) throw new Error(`Font file not found in node_modules: ${file}`)
  return join(root, "..", first)
})

for (const id of ids) {
  const started = performance.now()
  const variantDir = join(root, "variants", id)
  const outDir = join(root, "sites", id, "dist")
  const origin = flags.get("origin") ?? `https://${variantSites[id]}.sizable.dev`

  await rm(outDir, { recursive: true, force: true })
  await mkdir(outDir, { recursive: true })

  const bundle = await Bun.build({
    entrypoints: [join(variantDir, "styles.css"), join(variantDir, "client.ts")],
    outdir: outDir,
    target: "browser",
    minify: true,
    sourcemap: "none",
    publicPath: "/",
    // Fonts are plain files under /static/fonts (copied below), not bundled.
    external: ["/static/*"],
    naming: {
      entry: "assets/[name]-[hash].[ext]",
      chunk: "assets/[name]-[hash].[ext]",
      asset: "assets/[name]-[hash].[ext]",
    },
  })
  if (!bundle.success) {
    for (const log of bundle.logs) console.error(log)
    process.exit(1)
  }
  // Bun reports the JS entry as "entry-point" but the CSS entry as "asset".
  const urlsOf = (outputs: typeof bundle.outputs) =>
    outputs.map((o) => `/${relative(outDir, o.path).split("\\").join("/")}`)
  const assets = {
    css: urlsOf(bundle.outputs.filter((o) => o.path.endsWith(".css"))),
    js: urlsOf(bundle.outputs.filter((o) => o.kind === "entry-point" && o.path.endsWith(".js"))),
  }
  if (assets.css.length !== 1 || assets.js.length !== 1) {
    throw new Error(`Expected one CSS and one JS bundle for ${id}, got ${JSON.stringify(assets)}`)
  }

  const variant: Variant = (await import(join(variantDir, "render.ts"))).default
  const variantPages = variant.pages ?? pages
  for (const lang of langs) {
    for (const page of variantPages) {
      const ctx = createContext(page, lang)
      const html = renderDocument({ ctx, variant, page: variant.render(ctx), origin, preview, assets })
      const file = join(outDir, pagePath(page, lang), "index.html")
      await mkdir(dirname(file), { recursive: true })
      await writeFile(file, html)
    }
  }

  // Shared static files, then the variant's own (which may override them).
  await cp(join(root, "static"), join(outDir, "static"), { recursive: true })
  // Fonts referenced by shared/fonts.css. Bun's CSS bundler would inline them
  // as base64, so they are copied as plain files and referenced by absolute URL.
  await mkdir(join(outDir, "static", "fonts"), { recursive: true })
  for (const font of fontFiles) {
    await cp(font, join(outDir, "static", "fonts", basename(font)))
  }
  if (existsSync(join(variantDir, "static"))) {
    await cp(join(variantDir, "static"), join(outDir, "static"), { recursive: true, force: true })
  }
  const favicon = existsSync(join(variantDir, "favicon.svg"))
    ? join(variantDir, "favicon.svg")
    : join(root, "static", "favicon.svg")
  await cp(favicon, join(outDir, "favicon.svg"))

  await writeFile(
    join(outDir, "robots.txt"),
    preview ? "User-agent: *\nDisallow: /\n" : `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`,
  )
  if (!preview) {
    const urls = langs.flatMap((lang) => variantPages.map((page) => `${origin}${pagePath(page, lang)}`))
    await writeFile(
      join(outDir, "sitemap.xml"),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map((u) => `  <url><loc>${u}</loc></url>`)
        .join("\n")}\n</urlset>\n`,
    )
  }

  const files = [...new Bun.Glob("**/*").scanSync({ cwd: outDir })]
  console.log(
    `Built ${id} → ${relative(process.cwd(), outDir)} (${files.length} entries, ${Math.round(
      performance.now() - started,
    )} ms${preview ? ", preview/noindex" : ""})`,
  )
}
