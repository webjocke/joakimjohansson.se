// v2: a short, photographic page in the spirit of sindemark.com. The hero is
// a looping video of Joakim at his desk with agent threads floating around him,
// and the rest of the page takes its colours from that room: the dove-blue
// wall, the linen sofa, the oak table and the plants.

import { readFileSync } from "node:fs"
import { join } from "node:path"
import { mapPlaces, person } from "../../content.ts"
import { esc, type RenderContext, type Variant } from "../../shared/site.ts"
import { copy, type Copy, type ProjectCard, type Tool } from "./copy.ts"

const logoCache = new Map<string, string>()
/** A single-colour logo from ./logos, inlined so it takes the text colour. */
function logo(name: string): string {
  let svg = logoCache.get(name)
  if (svg === undefined) {
    svg = readFileSync(join(import.meta.dir, "logos", `${name}.svg`), "utf8").trim()
    logoCache.set(name, svg)
  }
  return svg
}

/** The profile links under About and Contact. */
function socialLinks(className: string): string {
  const links = [
    ["LinkedIn", person.linkedin],
    ["GitHub", person.github],
    ["X", person.x],
    ["Instagram", person.instagram],
  ]
  return `<p class="${className}">${links
    .map(([label, url]) => `<a href="${url}" target="_blank" rel="noopener">${label} ↗</a>`)
    .join("")}</p>`
}

/** Round flags for the language switch. It shows the flag of the language it switches to. */
const flags = {
  sv: `<svg viewBox="0 0 16 10" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="16" height="10" fill="#006aa7"/><path d="M5 0h2v10H5zM0 4h16v2H0z" fill="#fecc02"/></svg>`,
  en: `<svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><clipPath id="uk-t"><path d="M30 15h30v15zv15H0zH0V0zV0h30z"/></clipPath><path d="M0 0v30h60V0z" fill="#012169"/><path d="M0 0l60 30m0-30L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30m0-30L0 30" clip-path="url(#uk-t)" stroke="#c8102e" stroke-width="4"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#c8102e" stroke-width="6"/></svg>`,
}

function header(ctx: RenderContext, c: Copy): string {
  return `<a class="skip" href="#main">${esc(ctx.t.ui.skipToContent)}</a>
<header class="site-header">
  <a class="brand" href="${ctx.paths.home}">Joakim Johansson</a>
  <nav class="pill-nav" aria-label="${esc(ctx.t.ui.menu)}">
    <a href="#story">${c.nav.story}</a>
    <a href="#projects">${c.nav.work}</a>
    <a href="#about">${c.nav.about}</a>
    <a href="#setup">${c.nav.setup}</a>
  </nav>
  <div class="header-end">
    <a class="lang" href="${ctx.paths.switchLanguage}" hreflang="${ctx.otherLang}" lang="${ctx.otherLang}" aria-label="${esc(ctx.t.ui.switchLanguage)}" title="${esc(ctx.t.ui.otherLanguage)}">${flags[ctx.otherLang]}</a>
    <a class="btn btn--sun btn--small" href="#contact">${c.nav.contact}</a>
  </div>
</header>`
}

/** Threads that have already finished when the page loads. The rest are working. */
const DONE_AT_START = new Set([1, 4])

function hero(c: Copy): string {
  // CSS shows fewer threads on narrow screens. Without JavaScript they keep this state.
  const threads = c.threads
    .map(
      (t, i) => `<div class="thread-slot"><article class="thread${DONE_AT_START.has(i) ? " is-done" : ""}" data-thread data-next="${esc(t.next)}">
        <span class="thread__row"><span class="thread__status"></span><span class="thread__title">${esc(t.title)}</span></span>
        <span class="thread__prompt"><span></span></span>
      </article></div>`,
    )
    .join("")
  // With reduced motion no source matches, so the video stays on its poster.
  return `<section class="hero" aria-labelledby="hero-title" data-hero>
  <div class="hero__copy">
    <h1 id="hero-title" class="hero__title">
      <span class="hero__line">${c.hero.lines[0]}</span>
      <span class="hero__line">${c.hero.lines[1]}</span>
      <span class="hero__line hero__line--accent">${c.hero.lines[2]}</span>
    </h1>
    <p class="hero__lead">${c.hero.lead}</p>
    <div class="hero__actions">
      <a class="btn btn--sun" href="#projects">${c.hero.primary}</a>
      <a class="btn btn--ghost" href="#contact">${c.hero.secondary}</a>
    </div>
  </div>
  <div class="hero__figure" aria-hidden="true">
    <div class="hero__scene">
      <video class="hero__video" poster="/static/hero-4-poster.webp" width="1920" height="1080" autoplay muted loop playsinline>
        <source src="/static/hero-4-1080.webm" type="video/webm" media="(prefers-reduced-motion: no-preference)">
        <source src="/static/hero-4-1080.mp4" type="video/mp4" media="(prefers-reduced-motion: no-preference)">
      </video>
    </div>
    <div class="threads">${threads}</div>
  </div>
</section>`
}

function story(c: Copy): string {
  const s = c.story
  // Each word lights up as the statement scrolls through the screen.
  const words = s.statement.split(" ")
  return `<section class="story" id="story">
  <div class="wrap">
    <p class="story__statement" data-scroll style="--n:${words.length}">${words
      .map((w, i) => `<span style="--i:${i}">${w}</span>`)
      .join(" ")}</p>
    <ol class="chapters" data-scroll style="--n:${s.chapters.length}">
      ${s.chapters
        .map(
          (ch, i) => `<li class="chapter" style="--i:${i}" data-reveal>
        <span class="chapter__dot" aria-hidden="true"></span>
        <span class="chapter__when">${ch.when}</span>
        <h3>${ch.title}</h3>
        <p>${ch.text}</p>
      </li>`,
        )
        .join("")}
    </ol>
  </div>
</section>`
}

const glyphs: Record<NonNullable<ProjectCard["glyph"]>, string> = {
  skill: `<svg viewBox="0 0 120 120"><path d="M60 14 98 36v48L60 106 22 84V36z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/><path d="M60 14v46l38-24M60 60 22 36M60 60v46" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/></svg>`,
}

function card(p: ProjectCard, i: number): string {
  const media = p.image
    ? `<span class="card__media"><img src="${p.image}" alt="" loading="lazy" draggable="false" width="780" height="722"></span>`
    : `<span class="card__glyph" aria-hidden="true">${glyphs[p.glyph ?? "skill"]}</span>`
  return `<li style="--i:${i}" data-reveal><a class="card ${p.image ? "card--image" : `card--tone card--${p.tone ?? "wall"}`}" href="${p.url}" target="_blank" rel="noopener" draggable="false" data-tilt>
    ${media}
    <span class="card__go" aria-hidden="true">↗</span>
    <span class="card__info">
      <span class="card__name">${p.name}</span>
      <span class="card__text">${p.text}</span>
    </span>
  </a></li>`
}

function projects(c: Copy): string {
  const p = c.projects
  return `<section class="work" id="projects">
  <div class="wrap work__head" data-reveal>
    <h2>${p.title}</h2>
    <p>${p.lead}</p>
  </div>
  <div class="rail" data-rail data-scroll>
    <ul class="rail__track">${p.cards.map(card).join("")}</ul>
  </div>
  <p class="rail__hint" aria-hidden="true">${p.hint} <span>→</span></p>
</section>`
}

/**
 * Lets client.ts count a stat up from zero: "4,8/5" counts to 4.8 with one
 * decimal, "2 000+" to 2000. A separator before exactly three digits groups thousands.
 */
function countAttributes(value: string): string {
  const lead = value.match(/^\d[\d.,\s]*/)?.[0].trim()
  if (!lead) return ""
  const number = lead.replace(/\s/g, "").replace(/[.,](?=\d{3}(?:\D|$))/g, "").replace(",", ".")
  const decimals = number.split(".")[1]?.length ?? 0
  return ` data-count="${Number(number)}" data-decimals="${decimals}"`
}

/** A stat, with the rating drawn as five stars when it has one. */
function stat(x: Copy["sizable"]["stats"][number]): string {
  const stars =
    x.stars === undefined
      ? ""
      : `<span class="stars" aria-hidden="true"><span class="stars__fill" style="width:${(x.stars / 5) * 100}%"></span></span>`
  return `<div><dt>${x.label}</dt><dd${countAttributes(x.value)}>${x.value}</dd>${stars}</div>`
}

function sizable(c: Copy): string {
  const s = c.sizable
  return `<section class="spot" id="sizable">
  <div class="wrap spot__grid">
    <div class="spot__text" data-reveal>
      <h2>${s.title}</h2>
      ${s.text.map((p) => `<p>${p}</p>`).join("")}
      <dl class="spot__stats">${s.stats.map(stat).join("")}</dl>
      <div class="spot__actions">
        <a class="btn btn--ink" href="${person.sizable}" target="_blank" rel="noopener">${s.visit}</a>
        <a class="btn btn--line" href="${person.trustpilot}" target="_blank" rel="noopener">${s.reviews}</a>
      </div>
    </div>
    <div class="spot__media" aria-hidden="true" data-scroll>
      <figure class="shot shot--back"><img src="/static/sizable-product.webp" alt="" loading="lazy" width="1600" height="1000"></figure>
      <figure class="shot shot--front"><span class="shot__bar"><i></i><i></i><i></i><b>sizable.se</b></span><img src="/static/sizable-shop.webp" alt="" loading="lazy" width="1600" height="1000"></figure>
      <figure class="shot shot--phone"><span class="shot__screen"><span class="shot__island"></span><img src="/static/sizable-phone.webp" alt="" loading="lazy" width="780" height="1688"></span></figure>
    </div>
  </div>
</section>`
}

/** A tool's logo, or its first two letters in a small square when it has none. */
function mark(name: string, logoName: string | undefined): string {
  return logoName ? logo(logoName) : `<span class="mark-mono" aria-hidden="true">${esc(name.slice(0, 2))}</span>`
}

function tool(t: Tool): string {
  return `<li class="chip">${mark(t.name, t.logo)}<span>${esc(t.name)}</span></li>`
}

function about(c: Copy): string {
  const a = c.about
  return `<section class="about" id="about">
  <div class="wrap about__grid">
    <div class="about__photo" data-reveal data-scroll>
      <img src="/static/about-budapest.webp" alt="${esc(a.photoAlt)}" width="720" height="900" loading="lazy">
    </div>
    <div class="about__text" data-reveal>
      <h2>${a.title}</h2>
      ${a.text.map((p) => `<p>${p}</p>`).join("")}
      ${socialLinks("about__links")}
    </div>
  </div>
  <div class="wrap tools">
    <h3 data-reveal>${a.toolsTitle}</h3>
    <div class="tools__groups">
      ${a.tools
        .map(
          (g, i) => `<div class="tools__group" style="--d:${i * 70}ms" data-reveal><h4>${g.label}</h4><ul>${g.items.map(tool).join("")}</ul></div>`,
        )
        .join("")}
    </div>
  </div>
</section>`
}

// ─── Map ────────────────────────────────────────────────────────────────

/** Projects a real position onto the map, where Nyköping sits at (200, 180). */
function project([lat, lon]: [number, number]): [number, number] {
  return [200 + (lon - 17.0079) * 91.45, 180 - (lat - 58.753) * 178.7]
}

/** A smooth path through the points (Catmull-Rom as cubic Béziers). */
function smooth(points: [number, number][], closed: boolean): string {
  const n = points.length
  const at = (i: number) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))])
  const f = (v: number) => v.toFixed(1)
  let d = `M${f(points[0][0])} ${f(points[0][1])}`
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`
  }
  return closed ? `${d}Z` : d
}

// Simplified outlines, as latitude and longitude. The coast runs from north of
// Gävle down past Kalmar, far beyond the map's own box, so on wide screens the
// coast and the sea can carry on across the whole contact section.
const coast: [number, number][] = [
  [61.2, 17.25], [60.68, 17.2], [60.55, 17.6], [60.42, 18.15], [60.33, 18.45], [60.1, 18.82], [59.9, 18.95],
  [59.76, 18.95], [59.6, 18.75], [59.45, 18.4], [59.36, 18.15], [59.33, 18.07], [59.28, 18.3], [59.13, 18.4],
  [59.0, 18.1], [58.9, 17.95], [58.96, 17.75], [58.89, 17.55], [58.82, 17.3], [58.76, 17.1], [58.753, 17.008],
  [58.67, 17.1], [58.66, 16.85], [58.63, 16.55], [58.59, 16.19], [58.565, 16.45], [58.55, 16.75], [58.49, 16.94],
  [58.38, 16.88], [58.2, 16.8], [58.0, 16.75], [57.75, 16.65], [57.5, 16.7], [57.26, 16.5], [57.0, 16.45],
  [56.66, 16.37], [56.2, 16.0],
]
const islands: [number, number][][] = [
  // Gotland
  [
    [57.93, 18.75], [57.85, 19.05], [57.7, 18.85], [57.55, 18.8], [57.43, 18.85], [57.2, 18.6], [57.0, 18.4],
    [56.9, 18.15], [57.05, 18.1], [57.3, 18.1], [57.5, 18.1], [57.64, 18.28], [57.8, 18.5], [57.9, 18.62],
  ],
  // Öland
  [
    [57.37, 17.08], [57.2, 17.12], [56.95, 16.95], [56.7, 16.75], [56.45, 16.6], [56.2, 16.43], [56.3, 16.38],
    [56.6, 16.5], [56.9, 16.7], [57.15, 16.88],
  ],
]
const lakes: [number, number][][] = [
  // Mälaren
  [
    [59.33, 18.05], [59.4, 17.8], [59.45, 17.5], [59.5, 17.2], [59.58, 16.9], [59.61, 16.55], [59.55, 16.25],
    [59.5, 16.02], [59.43, 16.2], [59.4, 16.5], [59.37, 16.8], [59.38, 17.03], [59.3, 17.3], [59.27, 17.7], [59.3, 17.95],
  ],
  // Hjälmaren
  [[59.27, 15.75], [59.3, 16.05], [59.25, 16.35], [59.2, 16.05]],
  // Vättern, west of the map's box: only drawn when the map spreads across the section.
  [
    [58.88, 14.88], [58.7, 14.75], [58.45, 14.55], [58.2, 14.25], [57.95, 14.1], [57.77, 14.15], [57.85, 14.35],
    [58.1, 14.55], [58.4, 14.85], [58.62, 14.95],
  ],
]

function map(c: Copy): string {
  const m = c.contact.map
  const cx = 200
  // Everything east of the coast, out to far beyond the map's box.
  const sea = `M2400 -1600L${smooth(coast.map(project), false).slice(1)}L2400 2000Z`
  const place = (p: (typeof mapPlaces)[number], i: number) => {
    const left = p.x < cx - 20 && !p.edge
    if (p.home) {
      return `<g class="map__home" style="--i:${i}">
        <circle class="map__pulse" cx="${p.x}" cy="${p.y}" r="9"/>
        <circle class="map__home-dot" cx="${p.x}" cy="${p.y}" r="6.5"/>
        <text class="map__home-label" x="${p.x - 10}" y="${p.y - 13}" text-anchor="end">${p.name}</text>
      </g>`
    }
    return `<g class="map__place" style="--i:${i}">
        <circle cx="${p.x}" cy="${p.y}" r="3.2"/>
        <text x="${left ? p.x - 7 : p.x + 7}" y="${p.y + 3.5}"${left ? ' text-anchor="end"' : ""}>${p.name}</text>
      </g>`
  }
  return `<figure class="map" data-reveal>
  <svg class="map__svg" viewBox="0 0 400 360" role="img" aria-labelledby="map-title">
    <title id="map-title">${m.title}</title>
    <defs>
      <pattern id="map-dots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.1"/></pattern>
      <radialGradient id="map-fade-gradient" cx="200" cy="180" r="215" gradientUnits="userSpaceOnUse">
        <stop offset="0.55" stop-color="#fff"/>
        <stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </radialGradient>
      <mask id="map-fade"><rect width="400" height="360" fill="url(#map-fade-gradient)"/></mask>
    </defs>
    <g class="map__water" mask="url(#map-fade)">
      <path class="map__sea" d="${sea}"/>
      <path class="map__sea-dots" d="${sea}" fill="url(#map-dots)"/>
      ${islands.map((l) => `<path class="map__island" d="${smooth(l.map(project), true)}"/>`).join("")}
      ${lakes.map((l, i) => `<path class="map__lake${i === lakes.length - 1 ? " map__lake--wide" : ""}" d="${smooth(l.map(project), true)}"/>`).join("")}
    </g>
    <text class="map__sea-label" x="300" y="292" text-anchor="middle">${m.sea}</text>
    ${mapPlaces.map(place).join("")}
  </svg>
</figure>`
}

function contact(ctx: RenderContext, c: Copy): string {
  const k = c.contact
  return `<section class="contact" id="contact">
  <div class="wrap contact__grid">
    <div class="contact__text">
      <h2 data-reveal>${k.title}</h2>
      <p class="contact__lead" data-reveal>${k.lead}</p>
      <ul class="contact__terms" data-reveal>${k.terms.map((x) => `<li>${x}</li>`).join("")}</ul>
      <div class="contact__actions" data-reveal>
        <a class="btn btn--ink" href="${ctx.mailto}">${k.email} <span aria-hidden="true">→</span></a>
        ${socialLinks("contact__links")}
      </div>
    </div>
    ${map(c)}
  </div>
</section>`
}

function setup(c: Copy): string {
  const s = c.setup
  return `<section class="setup" id="setup">
  <div class="wrap">
    <div class="setup__head" data-reveal>
      <h2>${s.title}</h2>
      <p>${s.lead} <span class="setup__updated">${s.updated}</span></p>
    </div>
    <div class="setup__groups">
      ${s.groups
        .map(
          (g, i) => `<section class="setup__group" style="--d:${i * 80}ms" data-reveal><h3>${g.title}</h3><dl>${g.items
            .map((x) => `<div><dt>${mark(x.name, x.logo)}<span>${x.name}</span></dt><dd>${x.text}</dd></div>`)
            .join("")}</dl></section>`,
        )
        .join("")}
    </div>
  </div>
</section>`
}

function footer(c: Copy): string {
  return `<footer class="footer">
  <div class="wrap footer__inner">
    <span>© 2026 Joakim Johansson · Nyköping</span>
    <a href="${person.sourceCode}" target="_blank" rel="noopener">${c.footer.source} ↗</a>
  </div>
</footer>`
}

const variant: Variant = {
  // The colour of the wall behind the hero, which is what the top of the page shows.
  themeColor: { light: "#4b6891", dark: "#4b6891" },
  // The setup that used to be on /uses/ is now the last section of the start page.
  pages: ["home"],
  render(ctx) {
    const c = copy[ctx.lang]
    return {
      bodyClass: "page-home",
      head: '<link rel="preload" href="/static/hero-4-poster.webp" as="image" type="image/webp">',
      body: `${header(ctx, c)}
<main id="main">
${hero(c)}
${story(c)}
${projects(c)}
${sizable(c)}
${about(c)}
${contact(ctx, c)}
${setup(c)}
</main>
${footer(c)}`,
    }
  },
}

export default variant
