// Aurora: "Nordic night, cinematic". Dark-first, with a full-bleed night-sky
// hero (code-drawn aurora, stars, snow and a spruce treeline) that stays dark
// in both themes, frosted-glass agent threads, and a light "paper" band for
// the CV. Every visible string comes from content.ts, except the few bits of
// microcopy in `micro` below.

import {
  mapPlaces,
  mapRings,
  person,
  type AgentThread,
  type AiShare,
  type Content,
  type Frequency,
  type Lang,
  type Project,
  type ThreadStatus,
  type Who,
} from "../../content.ts"
import { esc, type RenderContext, type Variant } from "../../shared/site.ts"

/** Decorative microcopy that content.ts does not cover. */
const micro: Record<Lang, { mainNav: string; menuNav: string; newTab: string; threads: string }> = {
  en: { mainNav: "Main", menuNav: "Site menu", newTab: "opens in a new tab", threads: "threads" },
  sv: { mainNav: "Huvudmeny", menuNav: "Webbplatsmeny", newTab: "öppnas i en ny flik", threads: "trådar" },
}

// ---------------------------------------------------------------- icons

const svg = (body: string, cls = "i") =>
  `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`
const stroke = (d: string) =>
  `<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`

const icon = {
  arrowRight: svg(stroke("M5 12h14M13 6l6 6-6 6")),
  arrowLeft: svg(stroke("M19 12H5M11 6l-6 6 6 6")),
  arrowUp: svg(stroke("M12 19V5M6 11l6-6 6 6")),
  arrowDown: svg(stroke("M12 5v14M6 13l6 6 6-6")),
  external: svg(stroke("M7 17 17 7M9 7h8v8")),
  sun: svg(
    `<circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/>${stroke(
      "M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4",
    )}`,
    "i i-sun",
  ),
  moon: svg(stroke("M20 14.2A8 8 0 0 1 9.8 4a8 8 0 1 0 10.2 10.2Z"), "i i-moon"),
  menu: svg(stroke("M4 7h16M4 12h16M4 17h10"), "i i-menu"),
  close: svg(stroke("M6 6l12 12M18 6 6 18"), "i i-close"),
  mail: svg(stroke("M3.5 6.5h17v11h-17zM4 7l8 6 8-6")),
  check: svg(stroke("M5 12.5l4.5 4.5L19 7.5")),
  warn: svg(stroke("M12 4 2.8 19.5h18.4L12 4ZM12 10v4.2M12 17v.1")),
  branch: svg(stroke("M7 4v10.5M7 14.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM17 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM17 9.5c0 4-6 3-9.2 6.2")),
  pin: svg(stroke("M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11ZM12 12.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6Z")),
  globe: svg(
    stroke("M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3Z"),
  ),
  plus: svg(stroke("M12 5v14M5 12h14"), "i i-plus"),
  star: svg(`<path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1-4.5-4.3 6.1-.8Z" fill="currentColor"/>`),
  github: svg(
    `<path fill="currentColor" d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3"/>`,
  ),
  linkedin: svg(
    `<path fill="currentColor" d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.4V9h3.4v1.6h.1c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5v6.3ZM5.3 7.4a2.1 2.1 0 1 1 0-4.1 2.1 2.1 0 0 1 0 4.1Zm1.8 13.1H3.6V9h3.5v11.5ZM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0Z"/>`,
  ),
}

/** "How much did agents write" glyph: an empty, half or full ring. */
const shareGlyph: Record<AiShare, string> = {
  hand: svg(`<circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/>`, "i share__glyph"),
  hybrid: svg(
    `<circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4.5a7.5 7.5 0 0 1 0 15Z" fill="currentColor"/>`,
    "i share__glyph",
  ),
  agent: svg(
    `<circle cx="12" cy="12" r="7.5" fill="currentColor" stroke="currentColor" stroke-width="2"/>`,
    "i share__glyph",
  ),
}

const agentMark: Record<AgentThread["agent"], string> = { "Claude Code": "CC", Codex: "CX", "T3 Code": "T3" }

// ---------------------------------------------------------------- helpers

/** Deterministic PRNG so the generated forest is identical on every build. */
function random(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const n = (v: number) => Math.round(v)

/** One spruce silhouette with drooping branch tiers. */
function spruce(x: number, base: number, h: number, w: number, r: () => number): string {
  const tiers: [number, number][] = [
    [0.5, 0],
    [0.17, 0.27],
    [0.39, 0.22],
    [0.13, 0.5],
    [0.29, 0.46],
    [0.08, 0.72],
    [0.18, 0.68],
  ]
  const left = tiers.map(([hw, hf]) => `${n(x - hw * w * (0.85 + r() * 0.3))} ${n(base - hf * h)}`)
  const right = [...tiers].reverse().map(([hw, hf]) => `${n(x + hw * w * (0.85 + r() * 0.3))} ${n(base - hf * h)}`)
  return `M${[...left, `${n(x)} ${n(base - h)}`, ...right].join("L")}Z`
}

/** A two-layer spruce treeline on a snowy ground, 1600 × 240 viewBox. */
function forest(seed: number, cls: string): string {
  const r = random(seed)
  const farBase = (x: number) => 196 + 9 * Math.sin(x / 170 + 1) + 5 * Math.sin(x / 47)
  const nearBase = (x: number) => 224 + 7 * Math.sin(x / 230 + 2) + 3 * Math.sin(x / 61)

  let far = ""
  for (let x = -10; x < 1620; x += 9 + r() * 15) {
    const h = 22 + r() * 40
    far += spruce(x, farBase(x) + 4, h, h * 0.42, r)
  }
  let near = ""
  for (let x = -20; x < 1640; x += 16 + r() * 30) {
    if (r() < 0.12) continue
    const edge = Math.abs(x - 800) / 800
    const cluster = 0.5 + 0.5 * Math.sin(x / 120 + 1.3)
    const h = 34 + 150 * Math.pow(edge, 1.6) * (0.55 + r() * 0.6) + 46 * cluster * r()
    near += spruce(x, nearBase(x) + 6, h, h * 0.4, r)
  }
  const ground = (base: (x: number) => number) => {
    const pts: string[] = []
    for (let x = 0; x <= 1600; x += 40) pts.push(`${x} ${n(base(x))}`)
    return `M0 240L${pts.join("L")}L1600 240Z`
  }
  return `<svg class="${cls}" viewBox="0 0 1600 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
<path class="forest__far" d="${far}"/><path class="forest__far-ground" d="${ground(farBase)}"/>
<path class="forest__near" d="${near}"/><path class="forest__ground" d="${ground(nearBase)}"/>
<path class="forest__glint" d="M${Array.from({ length: 41 }, (_, i) => `${i * 40} ${n(nearBase(i * 40))}`).join("L")}"/>
</svg>`
}

/** The night-sky background used behind the hero and the Uses page head. */
function skyMedia(seed: number): string {
  // The flow-state video goes here later, as the first child of .hero__media:
  //   <video class="hero__video" autoplay muted loop playsinline preload="metadata" poster="…">
  //     <source src="…" type="video/mp4">
  //   </video>
  // styles.css already sizes .hero__video and hides the code-drawn aurora,
  // stars and snow when a video is present; the forest stays as the base.
  return `<div class="hero__media" data-sky aria-hidden="true">
<div class="hero__sky"></div>
<canvas class="hero__aurora" data-aurora></canvas>
<canvas class="hero__stars" data-stars></canvas>
<div class="hero__glow"></div>
${forest(seed, "hero__forest")}
<div class="hero__shade"></div>
</div>`
}

function sectionHead(
  id: string,
  no: string,
  kicker: string,
  title: string,
  lead?: string,
  extra = "",
  split = true,
): string {
  return `<header class="section-head${split ? " section-head--split" : ""}" data-reveal>
<div class="section-head__main">
<p class="kicker"><span class="kicker__no" aria-hidden="true">${no}</span><span>${kicker}</span></p>
<h2 class="section-title" id="${id}-title">${title}</h2>
</div>
${lead || extra ? `<div class="section-head__side">${lead ? `<p class="section-lead">${lead}</p>` : ""}${extra}</div>` : ""}
</header>`
}

function statusPill(status: ThreadStatus, t: Content): string {
  return `<span class="status status--${status}"><span class="status__dot" aria-hidden="true"></span>${t.ui.threadStatus[status]}</span>`
}

const pct = (p: number) => `${Math.round(p * 100)}%`

// ---------------------------------------------------------------- header

function header(ctx: RenderContext): string {
  const { t } = ctx
  const m = micro[ctx.lang]
  const home = ctx.page === "home" ? "" : ctx.paths.home
  const navItems: [string, string][] = [
    ["workflow", t.ui.nav.workflow],
    ["projects", t.ui.nav.projects],
    ["experience", t.ui.nav.experience],
    ["toolbox", t.ui.nav.toolbox],
    ["contact", t.ui.nav.contact],
  ]
  const usesCurrent = ctx.page === "uses" ? ' aria-current="page"' : ""
  const links = (cls: string) =>
    navItems.map(([id, label]) => `<li><a class="${cls}" href="${home}#${id}" data-nav="${id}">${label}</a></li>`).join("") +
    `<li><a class="${cls}" href="${ctx.paths.uses}"${usesCurrent}>${t.ui.nav.uses}</a></li>`
  const lang = `<a class="lang-link" href="${ctx.paths.switchLanguage}" hreflang="${ctx.otherLang}" lang="${ctx.otherLang}" aria-label="${esc(t.ui.switchLanguage)}">${t.ui.otherLanguageShort}</a>`

  return `<a class="skip-link" href="#main">${t.ui.skipToContent}</a>
<header class="site-header" data-header>
<div class="site-header__bar">
<a class="brand" href="${ctx.paths.home}" aria-label="${esc(`${person.name}, ${t.ui.nav.home}`)}">
<span class="brand__mark" aria-hidden="true">${person.initials}</span>
<span class="brand__text" aria-hidden="true"><span class="brand__name">${person.name}</span><span class="brand__role">${t.person.role}</span></span>
</a>
<nav class="nav" aria-label="${esc(m.mainNav)}"><ul class="nav__list">${links("nav__link")}</ul></nav>
<div class="header-actions">
<a class="avail-pill" href="${home}#contact"><span class="live-dot" aria-hidden="true"></span>${t.ui.available}</a>
${lang}
<button type="button" class="icon-btn theme-btn" data-theme-toggle aria-label="${esc(t.ui.themeToggle)}">${icon.sun}${icon.moon}</button>
<button type="button" class="icon-btn menu-btn" data-menu-button aria-expanded="false" aria-controls="site-menu" aria-label="${esc(t.ui.menu)}" data-open-label="${esc(t.ui.menu)}" data-close-label="${esc(t.ui.closeMenu)}">${icon.menu}${icon.close}</button>
</div>
</div>
<div class="menu" id="site-menu" hidden>
<nav class="menu__nav" aria-label="${esc(m.menuNav)}"><ul class="menu__list">${links("menu__link")}</ul></nav>
<div class="menu__foot">
<a class="avail-pill" href="${home}#contact"><span class="live-dot" aria-hidden="true"></span>${t.ui.available}</a>
<a class="menu__mail" href="${ctx.mailto}">${person.email}</a>
</div>
</div>
</header>`
}

// ---------------------------------------------------------------- hero

function heroThread(th: AgentThread, i: number, t: Content): string {
  return `<li class="tcard tcard--${i + 1} is-${th.status}" style="--k:${i}" data-thread data-progress="${th.progress}">
<div class="tcard__head">
<span class="tcard__agent"><span class="agent-mark">${agentMark[th.agent]}</span>${th.agent}</span>
${statusPill(th.status, t)}
</div>
<p class="tcard__branch">${icon.branch}<span>${th.branch}</span></p>
<ol class="tcard__lines">${th.lines.map((line) => `<li class="tcard__line" data-line="${esc(line)}">${line}</li>`).join("")}</ol>
<div class="tcard__foot"><span class="meter"><span class="meter__fill" data-bar style="--p:${th.progress}"></span></span><span class="tcard__pct" data-pct>${pct(th.progress)}</span></div>
</li>`
}

function hero(ctx: RenderContext): string {
  const { t } = ctx
  const last = t.hero.titleLines.length - 1
  const lines = t.hero.titleLines
    .map((line, i) => `<span class="hero__line${i === last ? " hero__line--glow" : ""}" style="--i:${i}">${line}</span>`)
    .join("")
  return `<section class="hero night" id="top" aria-labelledby="hero-title">
${skyMedia(7)}
<div class="hero__inner">
<div class="hero__content">
<p class="chip hero__chip"><span class="live-dot" aria-hidden="true"></span>${t.hero.availability}</p>
<h1 class="hero__title" id="hero-title">${lines}</h1>
<p class="hero__lead">${t.hero.lead}</p>
<div class="hero__ctas">
<a class="btn btn--primary" href="#workflow">${t.hero.primaryCta}${icon.arrowDown}</a>
<a class="btn btn--glass" href="#contact">${t.hero.secondaryCta}${icon.arrowRight}</a>
</div>
<p class="hero__disciplines">${t.hero.disciplines}</p>
</div>
<ul class="hero__threads" aria-hidden="true">${t.hero.threads.map((th, i) => heroThread(th, i, t)).join("")}</ul>
</div>
</section>`
}
// ---------------------------------------------------------------- approach

function approach(ctx: RenderContext): string {
  const a = ctx.t.approach
  const stops = a.scale
    .map((stop, i) => {
      const me = i === a.meIndex
      const side = i < a.meIndex ? "before" : i > a.meIndex ? "after" : "me"
      return `<li class="spectrum__stop spectrum__stop--${side}" style="--i:${i}"${me ? ' aria-current="true"' : ""}>
${me ? `<p class="spectrum__me"><span class="live-dot" aria-hidden="true"></span>${a.meLabel}</p>` : ""}
<span class="spectrum__node" aria-hidden="true"></span>
<h3 class="spectrum__label">${stop.label}</h3>
<p class="spectrum__note">${stop.note}</p>
</li>`
    })
    .join("")
  return `<section class="section section--approach" id="approach" aria-labelledby="approach-title">
<div class="wrap">
${sectionHead("approach", "01", a.kicker, a.title, a.lead)}
<div class="spectrum-wrap" data-reveal>
<div class="spectrum-stage" style="--stops:${a.scale.length};--me:${a.meIndex}">
<div class="spectrum__track" aria-hidden="true"><span class="spectrum__rail"></span><span class="spectrum__fray"></span><span class="spectrum__beam"></span></div>
<ol class="spectrum">${stops}</ol>
</div>
</div>
</div>
</section>`
}

// ---------------------------------------------------------------- workflow

const whoColor: Record<Who, string> = { me: "var(--amber)", agents: "var(--glacier)", both: "var(--aurora)" }

function workflow(ctx: RenderContext): string {
  const w = ctx.t.workflow
  const t = ctx.t
  const last = w.steps.length - 1
  const stops = w.steps.map((s, i) => `${whoColor[s.who]} ${((i / last) * 100).toFixed(1)}%`).join(", ")

  const steps = w.steps
    .map((s, i) => {
      const no = String(i + 1).padStart(2, "0")
      const open = i === 0
      return `<li class="flow__step flow__step--${s.who}" style="--col:${i + 1}">
<h3 class="flow__h"><button type="button" class="flow__btn" id="flow-btn-${i + 1}" data-flow-btn aria-expanded="${open}" aria-controls="flow-panel-${i + 1}">
<span class="flow__node" aria-hidden="true">${no}</span>
<span class="who who--${s.who}">${w.whoLabels[s.who]}</span>
<span class="flow__title">${s.title}</span>
<span class="flow__summary">${s.summary}</span>
<span class="flow__toggle" aria-hidden="true">${icon.plus}</span>
</button></h3>
<div class="flow__panel" id="flow-panel-${i + 1}" role="region" aria-labelledby="flow-btn-${i + 1}"${open ? "" : " hidden"}>
<div class="flow__panel-inner">
<p class="flow__detail">${s.detail}</p>
<div class="flow__example"><p class="flow__example-label">${w.exampleLabel}</p><p class="flow__example-text">${s.example}</p></div>
</div>
</div>
</li>`
    })
    .join("")

  const counts = (["running", "review", "done", "planning"] as ThreadStatus[])
    .map((status) => [status, w.board.filter((b) => b.status === status).length] as const)
    .filter(([, count]) => count > 0)
    .map(([status, count]) => `<span class="board__count board__count--${status}">${count} ${t.ui.threadStatus[status]}</span>`)
    .join("")

  const cards = w.board
    .map(
      (b, i) => `<li class="bcard is-${b.status}" style="--p:${b.progress};--rd:${i * 70}ms" data-reveal>
<div class="bcard__top"><span class="bcard__kind">${b.kind}</span>${statusPill(b.status, t)}</div>
<h4 class="bcard__title">${b.title}</h4>
<p class="bcard__meta"><span class="bcard__agent"><span class="agent-mark" aria-hidden="true">${agentMark[b.agent]}</span>${b.agent}</span><span class="bcard__branch">${icon.branch}${b.branch}</span></p>
<p class="bcard__log"><span aria-hidden="true">›</span> ${b.lines.join(" · ")}</p>
<div class="bcard__foot"><span class="meter" aria-hidden="true"><span class="meter__fill"></span></span><span class="bcard__pct">${pct(b.progress)}</span></div>
</li>`,
    )
    .join("")

  return `<section class="section section--workflow" id="workflow" aria-labelledby="workflow-title">
<div class="wrap">
${sectionHead("workflow", "02", w.kicker, w.title, w.lead)}
<ol class="flow" data-flow style="--flow-stops:${stops};--active:1" data-reveal>${steps}</ol>
<div class="board" aria-labelledby="board-title">
<div class="board__bar" data-reveal>
<span class="board__lights" aria-hidden="true"><i></i><i></i><i></i></span>
<div class="board__heading"><h3 class="board__title" id="board-title">${w.boardTitle}</h3><p class="board__lead">${w.boardLead}</p></div>
<p class="board__counts"><span class="board__count board__count--total">${w.board.length} ${micro[ctx.lang].threads}</span>${counts}</p>
</div>
<ul class="board__grid">${cards}</ul>
</div>
</div>
</section>`
}

// ---------------------------------------------------------------- about

function about(ctx: RenderContext): string {
  const j = ctx.t.journey
  const items = j.items
    .map(
      (it, i) => `<li class="tl${it.highlight ? " tl--hl" : ""}" style="--rd:${i * 60}ms" data-reveal>
<span class="tl__dot" aria-hidden="true"></span>
<p class="tl__when">${it.when}</p>
<p class="tl__text">${it.text}</p>
</li>`,
    )
    .join("")
  return `<section class="section section--about" id="about" aria-labelledby="about-title">
<div class="wrap about">
<div class="about__grid">
<div class="about__media" data-reveal>
<figure class="portrait">
<div class="portrait__window">
<img class="portrait__img" src="${person.headshot}" alt="${esc(j.photoAlt)}" width="536" height="536" loading="lazy" decoding="async">
</div>
<figcaption class="portrait__cap">${icon.pin}<span>${ctx.t.person.location}</span></figcaption>
</figure>
<p class="about__personal">${j.personal}</p>
</div>
<div class="about__body">
${sectionHead("about", "03", j.kicker, j.title, undefined, "", false)}
<p class="section-lead about__lead" data-reveal>${j.lead}</p>
<ol class="timeline">${items}</ol>
</div>
</div>
<blockquote class="about__quote" data-reveal>
<p>${j.quote}</p>
<footer><span class="about__sig">${person.name}</span></footer>
</blockquote>
</div>
</section>`
}

// ---------------------------------------------------------------- pitfalls

function pitfalls(ctx: RenderContext): string {
  const p = ctx.t.pitfalls
  const items = p.items
    .map(
      (it, i) => `<li class="pit" style="--rd:${(i % 3) * 80}ms" data-reveal>
<div class="pit__top"><span class="pit__no" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>${icon.warn}</div>
<h3 class="pit__title">${it.title}</h3>
<p class="pit__quote"><q>${it.quote}</q></p>
<p class="pit__answer">${icon.check}<span>${it.answer}</span></p>
</li>`,
    )
    .join("")
  return `<section class="section section--pitfalls" id="pitfalls" aria-labelledby="pitfalls-title">
<div class="wrap">
${sectionHead("pitfalls", "04", p.kicker, p.title, p.lead)}
<ol class="pits">${items}</ol>
</div>
</section>`
}

// ---------------------------------------------------------------- AI stance

function aiStance(ctx: RenderContext): string {
  const a = ctx.t.aiStance
  return `<section class="section section--ai" id="ai" aria-labelledby="ai-title">
<div class="ai__aurora" aria-hidden="true"></div>
<div class="wrap ai">
<div class="ai__statement">
${sectionHead("ai", "05", a.kicker, a.title, undefined, "", false)}
<div class="ai__paras" data-reveal>${a.paragraphs.map((para, i) => `<p class="${i === 0 ? "ai__p ai__p--lead" : "ai__p"}">${para}</p>`).join("")}</div>
</div>
<div class="ai__pledge" data-reveal>
<h3 class="ai__pledge-title">${a.pointsTitle}</h3>
<ul class="ai__points">${a.points.map((pt) => `<li>${icon.check}<span>${pt}</span></li>`).join("")}</ul>
</div>
</div>
</section>`
}

// ---------------------------------------------------------------- projects

function extLink(url: string, inner: string, cls: string, lang: Lang): string {
  return `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${inner}<span class="sr-only"> (${micro[lang].newTab})</span></a>`
}

function shareBadge(share: AiShare, label: string): string {
  return `<span class="share share--${share}">${shareGlyph[share]}${label}</span>`
}

/**
 * Column spans in the 12-column bento: the featured project (7, two rows tall)
 * with two 5-wide cards beside it, then rows of three. A row left with one or
 * two cards uses halves instead, so the grid never ends with a gap.
 */
function bentoSpans(count: number): number[] {
  const spans = [7, 5, 5].slice(0, count)
  const rest = Math.max(0, count - 3)
  const halves = rest % 3 === 1 ? Math.min(4, rest) : rest % 3 === 2 ? 2 : 0
  for (let i = 0; i < rest; i++) spans.push(i >= rest - halves ? 6 : 4)
  return spans
}

function project(p: Project, i: number, span: number, ctx: RenderContext): string {
  const { t } = ctx
  const stats = p.stats?.length
    ? `<dl class="proj__stats">${p.stats
        .map((s) => {
          const trust = s.label.includes("Trustpilot")
          const stars = trust ? `<span class="stars" aria-hidden="true">${icon.star.repeat(5)}</span>` : ""
          return `<div class="stat${trust ? " stat--trust" : ""}"><dt class="stat__label">${s.label}</dt><dd class="stat__value">${s.value}${stars}</dd></div>`
        })
        .join("")}</dl>`
    : ""
  const links = p.links.length
    ? `<ul class="proj__links" aria-label="${esc(`${p.name}: ${t.projects.linksLabel}`)}">${p.links
        .map((l) => `<li>${extLink(l.url, `<span>${l.label}</span>${icon.external}`, "proj__link", ctx.lang)}</li>`)
        .join("")}</ul>`
    : ""
  return `<li class="proj proj--${p.id}${p.featured ? " proj--featured" : ""}" style="--span:${span};--rd:${(i % 3) * 70}ms" data-reveal data-glow>
<article class="proj__card" aria-labelledby="proj-${p.id}">
<div class="proj__head">
<h3 class="proj__name" id="proj-${p.id}">${p.name}</h3>
${shareBadge(p.aiShare, t.projects.legend[p.aiShare])}
</div>
<p class="proj__summary">${p.summary}</p>
${stats}
<p class="proj__desc">${p.description}</p>
<p class="proj__ai share-note share-note--${p.aiShare}">${p.aiNote}</p>
<ul class="proj__stack">${p.stack.map((s) => `<li>${s}</li>`).join("")}</ul>
${links}
</article>
</li>`
}

function projects(ctx: RenderContext): string {
  const p = ctx.t.projects
  const spans = bentoSpans(p.items.length)
  const legend = `<ul class="legend share-legend">${(Object.keys(p.legend) as AiShare[])
    .map((k) => `<li>${shareBadge(k, p.legend[k])}</li>`)
    .join("")}</ul>`
  return `<section class="section section--projects" id="projects" aria-labelledby="projects-title">
<div class="wrap">
${sectionHead("projects", "06", p.kicker, p.title, p.lead, legend)}
<ul class="bento">${p.items.map((it, i) => project(it, i, spans[i] ?? 4, ctx)).join("")}</ul>
</div>
</section>`
}

// ---------------------------------------------------------------- experience

function experience(ctx: RenderContext): string {
  const e = ctx.t.experience
  const jobs = e.items
    .map(
      (it, i) => `<li class="job" style="--rd:${i * 90}ms" data-reveal>
<p class="job__period">${it.period}</p>
<div class="job__body">
<h3 class="job__role">${it.role}</h3>
<p class="job__org">${it.orgUrl ? extLink(it.orgUrl, `<span>${it.org}</span>${icon.external}`, "job__org-link", ctx.lang) : it.org}</p>
<p class="job__desc">${it.description}</p>
<ul class="tags">${it.tags.map((tag) => `<li>${tag}</li>`).join("")}</ul>
</div>
</li>`,
    )
    .join("")
  return `<section class="section section--experience band invert" id="experience" aria-labelledby="experience-title">
<div class="wrap exp">
${sectionHead("experience", "07", e.kicker, e.title, e.lead)}
<ol class="jobs">${jobs}</ol>
<div class="exp__foot" data-reveal>
<dl class="facts">
<div class="fact"><dt>${e.education.label}</dt><dd>${e.education.text}</dd></div>
<div class="fact"><dt>${e.languages.label}</dt><dd>${e.languages.text}</dd></div>
</dl>
<p class="exp__links">
${extLink(person.linkedin, `${icon.linkedin}<span>${e.linkedinCta}</span>`, "btn btn--ink", ctx.lang)}
${extLink(person.github, `${icon.github}<span>${e.githubCta}</span>`, "btn btn--outline", ctx.lang)}
</p>
</div>
</div>
</section>`
}

// ---------------------------------------------------------------- toolbox

function freqMark(freq: Frequency): string {
  return `<span class="freq freq--${freq}" aria-hidden="true"></span>`
}

function toolbox(ctx: RenderContext): string {
  const tb = ctx.t.toolbox
  const legend = `<ul class="legend freq-legend">${(Object.keys(tb.legend) as Frequency[])
    .map((k) => `<li>${freqMark(k)}${tb.legend[k]}</li>`)
    .join("")}</ul>`
  const groups = tb.groups
    .map(
      (g, i) => `<section class="tgroup" aria-labelledby="tgroup-${i}" style="--rd:${(i % 3) * 70}ms" data-reveal>
<h3 class="tgroup__title" id="tgroup-${i}">${g.name}</h3>
<ul class="tgroup__list">${g.items
        .map((it) =>
          it.freq
            ? `<li class="tool tool--${it.freq}">${freqMark(it.freq)}<span>${it.name}</span><span class="sr-only"> (${tb.legend[it.freq]})</span></li>`
            : `<li class="tool tool--plain"><span>${it.name}</span></li>`,
        )
        .join("")}</ul>
</section>`,
    )
    .join("")
  return `<section class="section section--toolbox" id="toolbox" aria-labelledby="toolbox-title">
<div class="wrap">
${sectionHead("toolbox", "08", tb.kicker, tb.title, tb.lead, legend)}
<div class="tgroups">${groups}</div>
<p class="toolbox__note" data-reveal>${tb.note}</p>
</div>
</section>`
}

// ---------------------------------------------------------------- contact

function ringPath(r: number): string {
  // Lower half of the ring, left to right, so textPath labels sit upright inside it.
  return `M${200 - r} 180A${r} ${r} 0 0 0 ${200 + r} 180`
}

function contactMap(ctx: RenderContext): string {
  const c = ctx.t.contact
  const places = mapPlaces
    .map((p) => {
      const left = !p.home && p.x < 160
      const label = p.home
        ? `<text class="map__name map__name--home" x="${p.x + 13}" y="${p.y + 4}">${p.name}</text>`
        : `<text class="map__name" x="${left ? p.x - 7 : p.x + 7}" y="${p.y + 3.5}" text-anchor="${left ? "end" : "start"}">${p.name}</text>`
      return p.home
        ? `<g class="map__home"><circle class="map__pulse" cx="${p.x}" cy="${p.y}" r="7"/><circle class="map__pulse map__pulse--2" cx="${p.x}" cy="${p.y}" r="7"/><circle class="map__home-dot" cx="${p.x}" cy="${p.y}" r="5"/>${label}</g>`
        : `<g class="map__place${p.edge ? " map__place--edge" : ""}"><circle cx="${p.x}" cy="${p.y}" r="${p.edge ? 3.2 : 2.6}"/>${label}</g>`
    })
    .join("")
  const desc = `${mapPlaces.map((p) => p.name).join(", ")}. ${c.mapLabels.near}. ${c.mapLabels.far}. ${c.mapLabels.remote}.`
  return `<figure class="map" data-reveal>
<figcaption class="map__title">${c.mapTitle}</figcaption>
<p class="map__remote">${icon.globe}<span>${c.mapLabels.remote}</span></p>
<svg class="map__svg" viewBox="0 0 400 360" role="img" aria-labelledby="map-svg-title map-svg-desc">
<title id="map-svg-title">${c.mapTitle}</title>
<desc id="map-svg-desc">${desc}</desc>
<defs>
<pattern id="map-dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.9" class="map__dot"/></pattern>
<radialGradient id="map-glow"><stop offset="0" class="map__glow-0"/><stop offset="1" class="map__glow-1"/></radialGradient>
<path id="ring-near-arc" d="${ringPath(mapRings.near)}"/>
<path id="ring-far-arc" d="${ringPath(mapRings.far)}"/>
</defs>
<rect width="400" height="360" fill="url(#map-dots)"/>
<circle cx="200" cy="180" r="${mapRings.far}" fill="url(#map-glow)" class="map__halo"/>
<g class="map__sea" aria-hidden="true">
<path d="M318 312q8-5 16 0t16 0 16 0 16 0M300 326q8-5 16 0t16 0 16 0 16 0 16 0M326 352q8-5 16 0t16 0 16 0"/>
<text x="352" y="342" text-anchor="middle">${c.mapLabels.sea}</text>
</g>
<circle class="map__ring map__ring--far" cx="200" cy="180" r="${mapRings.far}"/>
<circle class="map__ring map__ring--near" cx="200" cy="180" r="${mapRings.near}"/>
<text class="map__ring-label map__ring-label--far" dy="-6"><textPath href="#ring-far-arc" startOffset="50%" text-anchor="middle">${c.mapLabels.far}</textPath></text>
<text class="map__ring-label map__ring-label--near" dy="-6"><textPath href="#ring-near-arc" startOffset="50%" text-anchor="middle">${c.mapLabels.near}</textPath></text>
<path class="map__remote-arc" d="M200 180C300 190 380 150 400 6"/>
${places}
</svg>
</figure>`
}

function contact(ctx: RenderContext): string {
  const c = ctx.t.contact
  return `<section class="section section--contact" id="contact" aria-labelledby="contact-title">
<div class="contact__aurora" aria-hidden="true"></div>
<div class="wrap contact">
<div class="contact__main">
${sectionHead("contact", "09", c.kicker, c.title, undefined, "", false)}
<p class="section-lead" data-reveal>${c.lead}</p>
<div class="contact__cta" data-reveal>
<a class="btn btn--primary btn--xl" href="${ctx.mailto}">${icon.mail}<span>${c.emailCta}</span>${icon.arrowRight}</a>
<a class="contact__email" href="${ctx.mailto}">${person.email}</a>
</div>
<dl class="contact__rows" data-reveal>${c.rows.map((r) => `<div class="crow"><dt>${r.label}</dt><dd>${r.value}</dd></div>`).join("")}</dl>
<div class="contact__elsewhere" data-reveal>
<p class="contact__elsewhere-label">${c.elsewhere}</p>
<ul class="social">
<li>${extLink(person.linkedin, `${icon.linkedin}<span>LinkedIn</span>`, "social__link", ctx.lang)}</li>
<li>${extLink(person.github, `${icon.github}<span>GitHub</span>`, "social__link", ctx.lang)}</li>
</ul>
</div>
</div>
${contactMap(ctx)}
</div>
</section>`
}

// ---------------------------------------------------------------- colophon & footer

function colophon(ctx: RenderContext): string {
  const c = ctx.t.colophon
  return `<section class="colophon" aria-labelledby="colophon-title">
<div class="wrap colophon__inner" data-reveal>
<p class="colophon__mark" aria-hidden="true"><span class="agent-mark">CC</span><span class="agent-mark">CX</span><span class="agent-mark">T3</span><span class="agent-mark agent-mark--me">${person.initials}</span></p>
<div class="colophon__text">
<h2 class="colophon__title" id="colophon-title">${c.title}</h2>
<p>${c.text}</p>
</div>
${extLink(person.sourceCode, `${icon.github}<span>${c.linkLabel}</span>${icon.external}`, "btn btn--outline colophon__link", ctx.lang)}
</div>
</section>`
}

function footer(ctx: RenderContext): string {
  const { t } = ctx
  return `<footer class="site-footer">
<div class="footer__sky" aria-hidden="true">${forest(31, "footer__forest")}</div>
<div class="footer__body night">
<div class="wrap footer__inner">
<div class="footer__brand"><span class="brand__mark" aria-hidden="true">${person.initials}</span><div><p class="footer__name">${person.name}</p><p class="footer__tagline">${t.footer.tagline}</p></div></div>
<ul class="footer__links">
<li><a href="${ctx.mailto}">${icon.mail}<span>${person.email}</span></a></li>
<li>${extLink(person.linkedin, `${icon.linkedin}<span>LinkedIn</span>`, "", ctx.lang)}</li>
<li>${extLink(person.github, `${icon.github}<span>GitHub</span>`, "", ctx.lang)}</li>
</ul>
<div class="footer__meta">
<p>${t.footer.rights}</p>
<a class="footer__top" href="#top">${t.ui.backToTop}${icon.arrowUp}</a>
</div>
</div>
</div>
</footer>`
}

// ---------------------------------------------------------------- pages

function home(ctx: RenderContext): string {
  return `${header(ctx)}
<main id="main" tabindex="-1">
${hero(ctx)}
${approach(ctx)}
${workflow(ctx)}
${about(ctx)}
${pitfalls(ctx)}
${aiStance(ctx)}
${projects(ctx)}
${experience(ctx)}
${toolbox(ctx)}
${contact(ctx)}
${colophon(ctx)}
</main>
${footer(ctx)}`
}

function uses(ctx: RenderContext): string {
  const u = ctx.t.uses
  const groups = u.groups
    .map(
      (g, i) => `<section class="uses-group" aria-labelledby="uses-${i}" data-reveal>
<h2 class="uses-group__title" id="uses-${i}"><span class="kicker__no" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>${g.title}</h2>
<dl class="uses-list">${g.items.map((it) => `<div class="uses-item"><dt>${it.name}</dt><dd>${it.description}</dd></div>`).join("")}</dl>
</section>`,
    )
    .join("")
  return `${header(ctx)}
<main id="main" tabindex="-1">
<section class="hero hero--page night" id="top" aria-labelledby="uses-title">
${skyMedia(19)}
<div class="hero__inner hero__inner--page">
<div class="hero__content">
<p class="kicker">${u.kicker}</p>
<h1 class="page-title" id="uses-title">${u.title}</h1>
<p class="hero__lead">${u.lead}</p>
<p class="chip"><span class="live-dot" aria-hidden="true"></span>${u.updated}</p>
</div>
</div>
</section>
<div class="section section--uses">
<div class="wrap uses">${groups}
<p class="uses__back" data-reveal><a class="btn btn--outline" href="${ctx.paths.home}">${icon.arrowLeft}<span>${u.back}</span></a></p>
</div>
</div>
</main>
${footer(ctx)}`
}

const variant: Variant = {
  themeColor: { light: "#0B0F1A", dark: "#0B0F1A" },
  render(ctx) {
    return {
      body: ctx.page === "home" ? home(ctx) : uses(ctx),
      bodyClass: `aurora page-${ctx.page}`,
      head: `<link rel="preload" href="/static/fonts/bricolage-grotesque-latin-standard-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/static/fonts/geist-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>`,
    }
  },
}

export default variant
