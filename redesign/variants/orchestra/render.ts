// "Orchestra": the conductor, light and editorial. Joakim sits at the centre
// of a calm, slowly orbiting diagram; the agents and the review, test and
// deploy steps play around him. Fraunces for display, Figtree for text.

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
} from "../../content.ts"
import { esc, type RenderContext, type Variant } from "../../shared/site.ts"

/** Small decorative labels that are not part of the shared content. */
const micro: Record<
  Lang,
  {
    mainNav: string
    stage: string
    process: { review: string; tests: string; deploy: string }
    step: string
  }
> = {
  en: {
    mainNav: "Main",
    stage:
      "Diagram: Joakim in the centre, conducting parallel agent threads in Claude Code, Codex and T3 Code, with review, tests and deploy around them.",
    process: { review: "Review", tests: "Tests", deploy: "Deploy" },
    step: "Step",
  },
  sv: {
    mainNav: "Huvudmeny",
    stage:
      "Diagram: Joakim i mitten dirigerar parallella agenttrådar i Claude Code, Codex och T3 Code, med granskning, tester och deploy runt omkring.",
    process: { review: "Granskning", tests: "Tester", deploy: "Deploy" },
    step: "Steg",
  },
}

// ---------------------------------------------------------------- helpers

const pad = (n: number) => String(n).padStart(2, "0")
const external = (url: string) => `href="${esc(url)}" target="_blank" rel="noopener"`
const agentKey = (agent: AgentThread["agent"]) =>
  agent === "Codex" ? "codex" : agent === "T3 Code" ? "t3" : "claude"

const svgAttrs = 'aria-hidden="true" focusable="false"'
const icon = {
  arrow: `<svg class="i" viewBox="0 0 20 20" ${svgAttrs}><path d="M4 10h11.5M11 5.5 15.5 10 11 14.5"/></svg>`,
  external: `<svg class="i i-ext" viewBox="0 0 20 20" ${svgAttrs}><path d="M6.5 13.5 13.5 6.5M8 6.5h5.5V12"/></svg>`,
  back: `<svg class="i" viewBox="0 0 20 20" ${svgAttrs}><path d="M16 10H4.5M9 5.5 4.5 10 9 14.5"/></svg>`,
  up: `<svg class="i" viewBox="0 0 20 20" ${svgAttrs}><path d="M10 16V4.5M5.5 9 10 4.5 14.5 9"/></svg>`,
  check: `<svg class="i" viewBox="0 0 20 20" ${svgAttrs}><path d="M5 10.5 8.4 13.8 15 6.8"/></svg>`,
  plus: `<svg class="i" viewBox="0 0 20 20" ${svgAttrs}><path d="M10 4.5v11M4.5 10h11"/></svg>`,
  sun: `<svg class="i i-sun" viewBox="0 0 24 24" ${svgAttrs}><circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5 7 7M17 17l1.5 1.5M5.5 18.5 7 17M17 7l1.5-1.5"/></svg>`,
  moon: `<svg class="i i-moon" viewBox="0 0 24 24" ${svgAttrs}><path d="M19.5 14.6A7.8 7.8 0 0 1 9.4 4.5a7.8 7.8 0 1 0 10.1 10.1Z"/></svg>`,
  menu: `<svg class="i i-menu" viewBox="0 0 24 24" ${svgAttrs}><path d="M4 8.5h16M4 15.5h16"/></svg>`,
  close: `<svg class="i i-close" viewBox="0 0 24 24" ${svgAttrs}><path d="M6 6l12 12M18 6 6 18"/></svg>`,
  globe: `<svg class="i" viewBox="0 0 24 24" ${svgAttrs}><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.5 3.6 5.4 3.6 8.5s-1 6-3.6 8.5c-2.6-2.5-3.6-5.4-3.6-8.5s1-6 3.6-8.5Z"/></svg>`,
  star: `<svg class="i i-star" viewBox="0 0 20 20" ${svgAttrs}><path d="m10 2.6 2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 7.9l5-.7Z"/></svg>`,
  branch: `<svg class="i" viewBox="0 0 20 20" ${svgAttrs}><circle cx="6" cy="4.8" r="1.8"/><circle cx="6" cy="15.2" r="1.8"/><circle cx="14" cy="7.2" r="1.8"/><path d="M6 6.6v6.8M14 9c0 3-3.5 3.2-7.4 5"/></svg>`,
  mail: `<svg class="i" viewBox="0 0 24 24" ${svgAttrs}><rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="m4.5 7.5 7.5 5.5 7.5-5.5"/></svg>`,
  spark: `<svg class="i" viewBox="0 0 24 24" ${svgAttrs}><path d="M12 3.5c.7 4.4 2.6 6.4 8.5 8.5-5.9 2.1-7.8 4.1-8.5 8.5-.7-4.4-2.6-6.4-8.5-8.5 5.9-2.1 7.8-4.1 8.5-8.5Z"/></svg>`,
  review: `<svg class="i" viewBox="0 0 24 24" ${svgAttrs}><circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4.5 4.5"/></svg>`,
  tests: `<svg class="i" viewBox="0 0 24 24" ${svgAttrs}><rect x="4.5" y="4.5" width="15" height="15" rx="4"/><path d="m8.5 12.2 2.4 2.3 4.6-5"/></svg>`,
  deploy: `<svg class="i" viewBox="0 0 24 24" ${svgAttrs}><path d="M12 15.5V5M7.5 9.5 12 5l4.5 4.5M5 19h14"/></svg>`,
}

// Bezier shared with client.ts: a gentle, consistently curved line.
function curve(x1: number, y1: number, x2: number, y2: number, bend = 0.18) {
  const cx = (x1 + x2) / 2 - (y2 - y1) * bend
  const cy = (y1 + y2) / 2 + (x2 - x1) * bend
  return `M${x1} ${y1} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}`
}

// ------------------------------------------------------------- header/footer

function header(ctx: RenderContext): string {
  const { t, paths, page } = ctx
  const m = micro[ctx.lang]
  const prefix = page === "home" ? "" : paths.home
  const links = (["workflow", "projects", "experience", "toolbox", "contact"] as const)
    .map((id) => `<li><a href="${prefix}#${id}">${t.ui.nav[id]}</a></li>`)
    .join("")
  return `<a class="skip-link" href="#main">${t.ui.skipToContent}</a>
<header class="site-header" id="top" data-header>
  <div class="bar">
    <a class="brand" href="${paths.home}">
      <span class="brand-mark" aria-hidden="true">${person.initials}</span>
      <span class="brand-name">${person.name}</span>
    </a>
    <nav class="nav" id="site-nav" aria-label="${esc(m.mainNav)}">
      <ul>${links}<li class="nav-uses"><a href="${paths.uses}"${page === "uses" ? ' aria-current="page"' : ""}>${t.ui.nav.uses}</a></li></ul>
    </nav>
    <div class="bar-actions">
      <a class="avail" href="${prefix}#contact"><span class="live-dot" aria-hidden="true"></span>${t.ui.available}</a>
      <a class="lang-link" href="${paths.switchLanguage}" hreflang="${ctx.otherLang}" lang="${ctx.otherLang}" aria-label="${esc(t.ui.switchLanguage)}">${t.ui.otherLanguageShort}</a>
      <button type="button" class="icon-btn" data-theme-toggle aria-label="${esc(t.ui.themeToggle)}">${icon.moon}${icon.sun}</button>
      <button type="button" class="icon-btn menu-btn" data-menu-toggle aria-expanded="false" aria-controls="site-nav" aria-label="${esc(t.ui.menu)}" data-label-open="${esc(t.ui.menu)}" data-label-close="${esc(t.ui.closeMenu)}">${icon.menu}${icon.close}</button>
    </div>
  </div>
</header>`
}

function footer(ctx: RenderContext): string {
  const { t } = ctx
  return `<footer class="site-footer">
  <div class="wrap foot">
    <div class="foot-brand">
      <span class="brand-mark" aria-hidden="true">${person.initials}</span>
      <div>
        <p class="foot-name">${person.name}</p>
        <p class="foot-tag">${t.footer.tagline}</p>
      </div>
    </div>
    <ul class="foot-links">
      <li><a href="${ctx.mailto}">${person.email}</a></li>
      <li><a ${external(person.linkedin)}>LinkedIn${icon.external}</a></li>
      <li><a ${external(person.github)}>GitHub${icon.external}</a></li>
      <li><a href="${ctx.paths.switchLanguage}" hreflang="${ctx.otherLang}" lang="${ctx.otherLang}" aria-label="${esc(t.ui.switchLanguage)}">${t.ui.otherLanguage}</a></li>
    </ul>
    <p class="foot-rights">${t.footer.rights}</p>
    <a class="to-top" href="#top">${t.ui.backToTop}${icon.up}</a>
  </div>
</footer>`
}

function sectionHead(id: string, num: number, kicker: string, title: string, lead?: string): string {
  return `<header class="sec-head" data-reveal>
    <p class="kicker"><span class="kicker-num" aria-hidden="true">${pad(num)}</span>${kicker}</p>
    <h2 class="sec-title" id="${id}-title">${title}</h2>
    ${lead ? `<p class="sec-lead">${lead}</p>` : ""}
  </header>`
}

// ----------------------------------------------------------------- hero

/** Agent node anchors in the 1000 × 800 stage, on the inner orbit. */
const slots = [
  { side: "tl", x: 268, y: 296 },
  { side: "tr", x: 712, y: 262 },
  { side: "br", x: 724, y: 520 },
  { side: "bl", x: 276, y: 532 },
] as const
const processSlots = [
  { key: "review", x: 500, y: 128 },
  { key: "tests", x: 412, y: 682 },
  { key: "deploy", x: 588, y: 682 },
] as const
const center = { x: 500, y: 400 }

function threadCard(thread: AgentThread, i: number, t: Content): string {
  const slot = slots[i % slots.length]!
  return `<li class="tcard" data-thread="${i}" data-agent="${agentKey(thread.agent)}" data-status="${thread.status}" data-side="${slot.side}" style="--x:${slot.x / 10}%;--y:${slot.y / 8}%;--p:${thread.progress}">
      <div class="tcard-head">
        <span class="tcard-agent"><span class="adot"></span>${thread.agent}</span>
        <span class="tstatus" data-status="${thread.status}">${t.ui.threadStatus[thread.status]}</span>
      </div>
      <p class="tcard-branch">${icon.branch}<span>${thread.branch}</span></p>
      <ul class="tcard-lines">${thread.lines.map((line) => `<li><span class="tl-text">${line}</span></li>`).join("")}</ul>
      <div class="tcard-progress"><span></span></div>
    </li>`
}

function scene(): string {
  // Code-drawn stand-in for the future "flow state" video: a calm fjord
  // landscape that turns to night in the dark theme.
  return `<svg class="scene" viewBox="0 0 260 330" preserveAspectRatio="xMidYMid slice" ${svgAttrs}>
        <defs>
          <linearGradient id="scene-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style="stop-color:var(--scene-sky-a)"/>
            <stop offset="1" style="stop-color:var(--scene-sky-b)"/>
          </linearGradient>
        </defs>
        <rect width="260" height="330" fill="url(#scene-sky)"/>
        <g class="scene-stars">
          <circle cx="34" cy="40" r="1.1"/><circle cx="72" cy="22" r=".9"/><circle cx="118" cy="48" r="1.2"/><circle cx="226" cy="30" r="1"/><circle cx="150" cy="18" r=".8"/><circle cx="58" cy="78" r=".8"/><circle cx="240" cy="96" r=".9"/>
        </g>
        <circle class="scene-sun" cx="190" cy="86" r="21"/>
        <path class="scene-far" d="M0 214c26-14 44-22 70-20s40-26 66-30 46 16 68 14 38-12 56-8v160H0Z"/>
        <path class="scene-near" d="M0 250c34-18 64-10 92-16s52-22 84-20 56 18 84 12v104H0Z"/>
        <rect class="scene-water" y="272" width="260" height="58"/>
        <g class="scene-ripples"><path d="M28 288h46M118 296h62M196 286h40M60 306h36M150 314h52"/></g>
      </svg>`
}

function heroStage(ctx: RenderContext): string {
  const { t } = ctx
  const m = micro[ctx.lang]
  const threads = t.hero.threads.slice(0, slots.length)
  const flows = threads
    .map((thread, i) => {
      const s = slots[i]!
      const d = curve(center.x, center.y, s.x, s.y)
      return `<path class="flow-base" data-flow-base="${i}" data-agent="${agentKey(thread.agent)}" d="${d}"/><path class="flow" data-flow="${i}" data-agent="${agentKey(thread.agent)}" d="${d}"/>`
    })
    .join("")
  const procLines = processSlots
    .map((p, i) => `<path class="proc-line" data-proc-line="${i}" d="${curve(center.x, center.y, p.x, p.y, 0.06)}"/>`)
    .join("")
  const pucks = threads
    .map(
      (thread, i) =>
        `<span class="puck" data-puck="${i}" data-agent="${agentKey(thread.agent)}" style="--x:${slots[i]!.x / 10}%;--y:${slots[i]!.y / 8}%">${icon.spark}</span>`,
    )
    .join("")
  const procs = processSlots
    .map(
      (p, i) =>
        `<span class="proc" data-proc="${i}" style="--x:${p.x / 10}%;--y:${p.y / 8}%"><span class="proc-dot">${icon[p.key]}</span><span class="proc-label">${m.process[p.key]}</span></span>`,
    )
    .join("")

  return `<figure class="stage" role="img" aria-label="${esc(m.stage)}" data-stage>
    <div class="stage-diagram" data-stage-diagram>
      <svg class="stage-svg" viewBox="0 0 1000 800" ${svgAttrs}>
        <ellipse class="orbit orbit-outer" cx="500" cy="400" rx="478" ry="372"/>
        <ellipse class="orbit orbit-proc" cx="500" cy="405" rx="330" ry="278"/>
        <ellipse class="orbit orbit-agents" cx="500" cy="400" rx="262" ry="214"/>
        ${procLines}
        ${flows}
      </svg>
      <div class="token-layer" data-tokens></div>
      ${procs}
      <!-- Media slot: the "flow state" video goes here later. Swap .scene for
           <video class="scene" autoplay muted loop playsinline poster="…">. -->
      <div class="stage-media" data-media-slot="hero-video">
        ${scene()}
        <span class="conductor">
          <img src="${person.headshot}" alt="" width="536" height="536" decoding="async" fetchpriority="high">
        </span>
        <span class="me-tag">${t.workflow.whoLabels.me}</span>
      </div>
      ${pucks}
    </div>
    <ol class="threads">${threads.map((thread, i) => threadCard(thread, i, t)).join("")}</ol>
  </figure>`
}

function hero(ctx: RenderContext): string {
  const { t } = ctx
  const [l1, l2, l3] = t.hero.titleLines
  return `<section class="hero" aria-labelledby="hero-title">
  <div class="hero-inner">
    <div class="hero-copy">
      <p class="avail-chip"><span class="live-dot" aria-hidden="true"></span>${t.hero.availability}</p>
      <h1 class="hero-title" id="hero-title"><span class="ht ht-1">${l1}</span> <span class="ht ht-2">${l2}</span> <span class="ht ht-3"><em>${l3}</em><svg class="baton" viewBox="0 0 600 44" preserveAspectRatio="none" ${svgAttrs}><path pathLength="1" d="M8 30C110 12 236 6 352 18c88 9 160 17 236-6"/></svg></span></h1>
      <p class="hero-lead">${t.hero.lead}</p>
      <div class="ctas">
        <a class="btn btn-primary" href="#workflow">${t.hero.primaryCta}${icon.arrow}</a>
        <a class="btn btn-ghost" href="#contact">${t.hero.secondaryCta}</a>
      </div>
      <p class="disciplines">${t.hero.disciplines}</p>
    </div>
    ${heroStage(ctx)}
  </div>
</section>`
}

// -------------------------------------------------------------- approach

function approach(ctx: RenderContext): string {
  const a = ctx.t.approach
  const n = a.scale.length
  const stops = a.scale
    .map((stop, i) => {
      const me = i === a.meIndex
      const marker = me
        ? `<span class="spec-marker"><span class="spec-flag">${a.meLabel}</span><span class="spec-face"><img src="${person.headshot}" alt="" width="536" height="536" loading="lazy" decoding="async"></span><span class="spec-baton" aria-hidden="true"></span></span>`
        : ""
      return `<li class="spec-stop${me ? " is-me" : ""}" data-pos="${i}"${me ? ' aria-current="true"' : ""}>
        ${marker}<span class="spec-dot" aria-hidden="true"></span>
        <h3 class="spec-label">${stop.label}</h3>
        <p class="spec-note">${stop.note}</p>
      </li>`
    })
    .join("")
  return `<section class="sec approach" id="approach" aria-labelledby="approach-title">
  <div class="wrap">
    ${sectionHead("approach", 1, a.kicker, a.title, a.lead)}
    <div class="spectrum" data-reveal style="--n:${n};--me:${a.meIndex}">
      <div class="spec-track" aria-hidden="true"><span class="spec-fill"></span></div>
      <ol class="spec-stops">${stops}</ol>
    </div>
  </div>
</section>`
}

// -------------------------------------------------------------- workflow

function scorePanel(ctx: RenderContext): string {
  const { t } = ctx
  const m = micro[ctx.lang]
  const agents = [
    { key: "claude", name: "Claude Code", x: 300, y: 66 },
    { key: "codex", name: "Codex", x: 336, y: 182 },
    { key: "t3", name: "T3 Code", x: 300, y: 298 },
  ]
  const me = { x: 118, y: 182 }
  const first = t.workflow.steps[0]!
  return `<div class="score-panel" data-score-panel data-who="${first.who}" aria-hidden="true">
    <svg class="score-svg" viewBox="0 0 420 372">
      <defs><clipPath id="score-me-clip"><circle cx="${me.x}" cy="${me.y}" r="50"/></clipPath></defs>
      <ellipse class="sc-together" cx="226" cy="182" rx="196" ry="164"/>
      ${agents
        .map(
          (a) =>
            `<path class="sc-link" d="${curve(me.x, me.y, a.x, a.y, 0.12)}"/><path class="sc-flow" data-agent="${a.key}" d="${curve(me.x, me.y, a.x, a.y, 0.12)}"/><path class="sc-flow sc-back" d="${curve(a.x, a.y, me.x, me.y, -0.12)}"/>`,
        )
        .join("")}
      <g class="sc-me">
        <circle class="sc-halo" cx="${me.x}" cy="${me.y}" r="64"/>
        <circle class="sc-ring" cx="${me.x}" cy="${me.y}" r="56"/>
        <image href="${person.headshot}" x="${me.x - 50}" y="${me.y - 50}" width="100" height="100" clip-path="url(#score-me-clip)" preserveAspectRatio="xMidYMid slice"/>
        <text class="sc-me-label" x="${me.x}" y="${me.y + 86}">${t.workflow.whoLabels.me}</text>
      </g>
      ${agents
        .map(
          (a) => `<g class="sc-agent" data-agent="${a.key}">
        <circle class="sc-agent-halo" cx="${a.x}" cy="${a.y}" r="38"/>
        <circle class="sc-agent-dot" cx="${a.x}" cy="${a.y}" r="27"/>
        <path class="sc-spark" transform="translate(${a.x - 12} ${a.y - 12})" d="M12 3.5c.7 4.4 2.6 6.4 8.5 8.5-5.9 2.1-7.8 4.1-8.5 8.5-.7-4.4-2.6-6.4-8.5-8.5 5.9-2.1 7.8-4.1 8.5-8.5Z"/>
        <text class="sc-agent-label" x="${a.x}" y="${a.y + 50}">${a.name}</text>
      </g>`,
        )
        .join("")}
    </svg>
    <div class="score-caption">
      <p class="score-num"><span data-score-num>01</span><span class="score-of">/ ${pad(t.workflow.steps.length)}</span></p>
      <div>
        <p class="score-step-label">${m.step} <span data-score-step>1</span></p>
        <p class="score-title" data-score-title>${first.title}</p>
        <p class="who-pill" data-who="${first.who}" data-score-who>${t.workflow.whoLabels[first.who]}</p>
      </div>
    </div>
    <ol class="score-dots">${t.workflow.steps.map((s, i) => `<li data-who="${s.who}"${i === 0 ? ' class="is-active"' : ""}></li>`).join("")}</ol>
  </div>`
}

function workflow(ctx: RenderContext): string {
  const { t } = ctx
  const w = t.workflow
  const steps = w.steps
    .map(
      (s, i) => `<li class="step${i === 0 ? " is-active" : ""}" data-step="${i}" data-who="${s.who}" data-title="${esc(s.title)}" data-who-label="${esc(w.whoLabels[s.who])}">
        <div class="step-head">
          <span class="step-num" aria-hidden="true">${pad(i + 1)}</span>
          <span class="who-pill" data-who="${s.who}">${w.whoLabels[s.who]}</span>
        </div>
        <h3 class="step-title">${s.title}</h3>
        <details class="step-more">
          <summary><span class="step-summary">${s.summary}</span><span class="more-icon">${icon.plus}</span></summary>
          <div class="step-body">
            <p>${s.detail}</p>
            <div class="example"><p class="example-label">${w.exampleLabel}</p><p>${s.example}</p></div>
          </div>
        </details>
      </li>`,
    )
    .join("")

  const lanes = w.board
    .map((b) => {
      const pct = Math.round(b.progress * 100)
      return `<li class="lane" data-agent="${agentKey(b.agent)}" data-status="${b.status}" style="--p:${b.progress}">
        <div class="lane-meta">
          <p class="lane-kind">${b.kind}</p>
          <h4 class="lane-title">${b.title}</h4>
          <p class="lane-agent"><span class="adot"></span>${b.agent} <span class="lane-branch">${b.branch}</span></p>
        </div>
        <div class="staff" role="progressbar" aria-label="${esc(b.title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}">
          <span class="staff-lines" aria-hidden="true"></span>
          <span class="staff-fill" aria-hidden="true"></span>
          <span class="staff-note" aria-hidden="true">${b.status === "done" ? icon.check : ""}</span>
          <span class="staff-bar" aria-hidden="true"></span>
          <p class="staff-line">${b.lines[0] ?? ""}</p>
        </div>
        <p class="lane-status"><span class="tstatus" data-status="${b.status}">${t.ui.threadStatus[b.status]}</span></p>
      </li>`
    })
    .join("")

  return `<section class="sec workflow" id="workflow" aria-labelledby="workflow-title">
  <div class="wrap">
    ${sectionHead("workflow", 2, w.kicker, w.title, w.lead)}
    <div class="wf-grid">
      <div class="wf-sticky">${scorePanel(ctx)}</div>
      <ol class="steps">${steps}</ol>
    </div>
    <div class="board" data-reveal>
      <div class="board-head">
        <h3 class="board-title">${w.boardTitle}</h3>
        <p class="board-lead">${w.boardLead}</p>
      </div>
      <ol class="lanes">${lanes}</ol>
    </div>
  </div>
</section>`
}

// ----------------------------------------------------------------- about

function about(ctx: RenderContext): string {
  const j = ctx.t.journey
  const items = j.items
    .map(
      (item) =>
        `<li class="jitem${item.highlight ? " is-highlight" : ""}"><span class="jdot" aria-hidden="true"></span><p class="jwhen">${item.when}</p><p class="jtext">${item.text}</p></li>`,
    )
    .join("")
  return `<section class="sec about band-sand" id="about" aria-labelledby="about-title">
  <div class="wrap about-grid">
    <div class="about-media" data-reveal>
      <div class="portrait">
        <span class="portrait-blob" aria-hidden="true"></span>
        <span class="portrait-ring" aria-hidden="true"></span>
        <img src="${person.headshot}" alt="${esc(j.photoAlt)}" width="536" height="536" loading="lazy" decoding="async">
      </div>
      <p class="about-personal">${j.personal}</p>
    </div>
    <div class="about-copy">
      ${sectionHead("about", 3, j.kicker, j.title, j.lead)}
      <ol class="journey" data-reveal>${items}</ol>
    </div>
  </div>
  <figure class="wrap pull-quote" data-reveal>
    <blockquote><p>${j.quote}</p></blockquote>
    <figcaption>${person.name}</figcaption>
  </figure>
</section>`
}

// -------------------------------------------------------------- pitfalls

function pitfalls(ctx: RenderContext): string {
  const p = ctx.t.pitfalls
  const items = p.items
    .map(
      (item, i) => `<li class="pit" data-reveal style="--i:${i % 3}">
        <span class="pit-num" aria-hidden="true">${pad(i + 1)}</span>
        <h3 class="pit-title">${item.title}</h3>
        <p class="pit-quote"><q>${item.quote}</q></p>
        <p class="pit-answer"><span class="check-dot">${icon.check}</span><span>${item.answer}</span></p>
      </li>`,
    )
    .join("")
  return `<section class="sec pitfalls" id="pitfalls" aria-labelledby="pitfalls-title">
  <div class="wrap">
    ${sectionHead("pitfalls", 4, p.kicker, p.title, p.lead)}
    <ol class="pit-grid">${items}</ol>
  </div>
</section>`
}

// ------------------------------------------------------------ AI stance

function aiStance(ctx: RenderContext): string {
  const a = ctx.t.aiStance
  const [first, ...rest] = a.paragraphs
  return `<section class="sec ai band-fjord" id="ai" aria-labelledby="ai-title">
  <svg class="ai-orbits" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" ${svgAttrs}>
    <ellipse cx="980" cy="400" rx="520" ry="420"/><ellipse cx="980" cy="400" rx="380" ry="300"/><ellipse cx="980" cy="400" rx="240" ry="190"/>
    <circle class="ai-o-dot" cx="1132" cy="148" r="7"/><circle class="ai-o-dot" cx="606" cy="520" r="5"/><circle class="ai-o-dot" cx="760" cy="230" r="4"/>
  </svg>
  <div class="wrap ai-grid">
    <div class="ai-copy">
      ${sectionHead("ai", 5, a.kicker, a.title)}
      <div class="ai-text" data-reveal>
        ${first ? `<p>${first}</p>` : ""}
        ${rest.map((p) => `<p class="ai-emph">${p}</p>`).join("")}
      </div>
    </div>
    <div class="ai-points" data-reveal>
      <h3 class="ai-points-title">${a.pointsTitle}</h3>
      <ul>${a.points.map((p) => `<li><span class="check-dot">${icon.check}</span><span>${p}</span></li>`).join("")}</ul>
    </div>
  </div>
</section>`
}

// -------------------------------------------------------------- projects

function shareBadge(share: AiShare, t: Content): string {
  return `<span class="share" data-share="${share}"><span class="share-dot" aria-hidden="true"></span>${t.projects.legend[share]}</span>`
}

const motifs: Record<string, string> = {
  enkelsynk: `<g transform="translate(62 58)"><rect class="m-paper" width="112" height="144" rx="18"/><rect class="m-a" x="18" y="20" width="46" height="8" rx="4"/><rect class="m-c" x="18" y="98" width="14" height="26" rx="5"/><rect class="m-c" x="38" y="80" width="14" height="44" rx="5"/><rect class="m-c" x="58" y="62" width="14" height="62" rx="5"/><rect class="m-a" x="78" y="44" width="14" height="80" rx="5"/></g>
    <g transform="translate(226 58)"><rect class="m-paper" width="112" height="144" rx="18"/><rect class="m-a" x="18" y="20" width="46" height="8" rx="4"/><rect class="m-soft" x="18" y="46" width="76" height="6" rx="3"/><rect class="m-soft" x="18" y="62" width="62" height="6" rx="3"/><rect class="m-soft" x="18" y="78" width="70" height="6" rx="3"/><rect class="m-soft" x="18" y="94" width="54" height="6" rx="3"/><rect class="m-e" x="18" y="116" width="40" height="8" rx="4"/></g>
    <path class="m-stroke-a" d="M180 106c14-22 26-24 40 0"/><path class="m-stroke-a" d="m213 98 8 9 4-11"/><path class="m-stroke-c" d="M220 156c-14 22-26 24-40 0"/><path class="m-stroke-c" d="m187 164-8-9-4 11"/>`,
  "mr-overview": `<g class="m-net"><path d="M70 70 140 110 210 72 270 120 330 84M140 110 120 180 200 196 270 120M200 196 300 190 330 84M120 180 60 150"/></g>
    <circle class="m-c" cx="70" cy="70" r="9"/><circle class="m-a" cx="140" cy="110" r="11"/><circle class="m-c" cx="210" cy="72" r="8"/><circle class="m-c" cx="120" cy="180" r="9"/><circle class="m-e" cx="200" cy="196" r="9"/><circle class="m-c" cx="300" cy="190" r="8"/><circle class="m-c" cx="330" cy="84" r="9"/><circle class="m-c" cx="60" cy="150" r="7"/>
    <circle class="m-paper m-lens" cx="270" cy="120" r="56"/><circle class="m-a" cx="270" cy="120" r="16"/><rect class="m-c" x="236" y="146" width="44" height="7" rx="3.5"/><rect class="m-e" x="236" y="88" width="30" height="7" rx="3.5"/><rect class="m-c" x="284" y="88" width="22" height="7" rx="3.5"/>
    <path class="m-stroke-a" d="m311 161 30 30"/>`,
  skills: `<g transform="rotate(-12 200 230)"><rect class="m-d2" x="132" y="56" width="136" height="168" rx="18"/></g>
    <g transform="rotate(10 200 230)"><rect class="m-b2" x="132" y="52" width="136" height="168" rx="18"/></g>
    <rect class="m-paper" x="132" y="46" width="136" height="168" rx="18"/><rect class="m-a" x="152" y="68" width="62" height="9" rx="4.5"/><rect class="m-soft" x="152" y="94" width="96" height="6" rx="3"/><rect class="m-soft" x="152" y="110" width="84" height="6" rx="3"/><rect class="m-soft" x="152" y="126" width="92" height="6" rx="3"/><rect class="m-soft" x="152" y="142" width="64" height="6" rx="3"/><rect class="m-c" x="152" y="170" width="44" height="18" rx="9"/>
    <path class="m-e" d="M246 156c.9 6 3.5 8.7 11.5 11.5-8 2.8-10.6 5.5-11.5 11.5-.9-6-3.5-8.7-11.5-11.5 8-2.8 10.6-5.5 11.5-11.5Z"/>`,
  platform: `<rect class="m-paper" x="98" y="164" width="204" height="52" rx="20"/><circle class="m-c" cx="276" cy="190" r="5"/><rect class="m-soft" x="122" y="186" width="60" height="6" rx="3"/>
    <rect class="m-a" x="112" y="104" width="54" height="44" rx="10"/><rect class="m-c" x="174" y="104" width="54" height="44" rx="10"/><rect class="m-a" x="236" y="104" width="54" height="44" rx="10"/><rect class="m-c" x="143" y="54" width="54" height="44" rx="10"/><rect class="m-a" x="205" y="54" width="54" height="44" rx="10"/>
    <g class="m-slats"><path d="M122 118h34M122 128h34M184 118h34M184 128h34M246 118h34M246 128h34M153 68h34M153 78h34M215 68h34M215 78h34"/></g>
    <circle class="m-e" cx="312" cy="72" r="20"/><rect class="m-paper" x="304" y="70" width="16" height="12" rx="3"/><path class="m-stroke-paper" d="M307 70v-4a5 5 0 0 1 10 0v4"/>`,
  "redmine-mcp": `<g transform="translate(58 70)"><rect class="m-paper" width="128" height="120" rx="18"/><rect class="m-e" x="16" y="18" width="52" height="16" rx="8"/><rect class="m-soft" x="16" y="50" width="94" height="7" rx="3.5"/><rect class="m-soft" x="16" y="66" width="76" height="7" rx="3.5"/><rect class="m-soft" x="16" y="82" width="86" height="7" rx="3.5"/></g>
    <path class="m-dots" d="M194 130h52"/>
    <path class="m-stroke-a" d="M276 70v120"/><path class="m-stroke-c" d="M336 92c0 46-60 40-60 82"/><circle class="m-a" cx="276" cy="70" r="12"/><circle class="m-a" cx="276" cy="190" r="12"/><circle class="m-c" cx="336" cy="92" r="12"/><circle class="m-paper" cx="276" cy="190" r="5"/>`,
  pollwell: `<rect class="m-paper" x="140" y="26" width="120" height="210" rx="24"/><rect class="m-soft" x="182" y="40" width="36" height="6" rx="3"/>
    <rect class="m-a" x="158" y="78" width="84" height="22" rx="11"/><rect class="m-c" x="158" y="112" width="60" height="22" rx="11"/><rect class="m-b2" x="158" y="146" width="40" height="22" rx="11"/><rect class="m-d2" x="158" y="180" width="24" height="22" rx="11"/>
    <circle class="m-c" cx="96" cy="88" r="10"/><circle class="m-a" cx="74" cy="148" r="7"/><circle class="m-e" cx="312" cy="74" r="8"/><circle class="m-c" cx="324" cy="160" r="11"/><circle class="m-a" cx="292" cy="206" r="6"/>`,
  small: `<rect class="m-c" x="62" y="70" width="178" height="124" rx="16"/><g class="m-pins">${Array.from({ length: 10 }, (_, i) => `<rect x="${78 + i * 15}" y="80" width="8" height="8" rx="2"/>`).join("")}</g><rect class="m-paper" x="86" y="112" width="62" height="54" rx="8"/><rect class="m-a" x="164" y="120" width="54" height="10" rx="5"/><rect class="m-a" x="164" y="140" width="38" height="10" rx="5"/>
    <circle class="m-paper m-lens" cx="306" cy="112" r="34"/><circle class="m-e" cx="306" cy="112" r="18"/>
    <path class="m-stroke-e" d="M40 224h34v-14h8v14h40v-14h8v14h10v-14h8v14h44v-14h64v14h96"/>`,
}

function motif(project: Project): string {
  const art = motifs[project.id]
  if (!art) return ""
  return `<div class="motif" data-motif="${project.id}"><svg viewBox="0 0 400 260" ${svgAttrs}>${art}</svg></div>`
}

function projectLinks(project: Project, label: string): string {
  if (project.links.length === 0) return ""
  return `<ul class="proj-links" aria-label="${esc(label)}">${project.links
    .map((link) => {
      const trust = link.url.includes("trustpilot")
      return `<li><a class="${trust ? "link-pill link-trust" : "link-pill"}" ${external(link.url)}>${trust ? icon.star : ""}${link.label}${icon.external}</a></li>`
    })
    .join("")}</ul>`
}

function projects(ctx: RenderContext): string {
  const { t } = ctx
  const p = t.projects
  const featured = p.items.find((item) => item.featured)
  const rest = p.items.filter((item) => item !== featured)
  const stack = (items: string[]) => `<ul class="stack">${items.map((s) => `<li>${s}</li>`).join("")}</ul>`
  const ai = (item: Project) => `<div class="proj-ai">${shareBadge(item.aiShare, t)}<span class="ai-note">${item.aiNote}</span></div>`
  const trustpilot = featured?.links.find((l) => l.url.includes("trustpilot"))?.url ?? person.trustpilot

  const feat = featured
    ? `<article class="feat" data-reveal aria-labelledby="proj-${featured.id}">
      <div class="feat-copy">
        <p class="feat-summary">${featured.summary}</p>
        <h3 class="feat-name" id="proj-${featured.id}">${featured.name}</h3>
        <p class="proj-desc">${featured.description}</p>
        ${ai(featured)}
        ${stack(featured.stack)}
        ${projectLinks(featured, p.linksLabel)}
      </div>
      <div class="feat-stats">
        <svg class="feat-arcs" viewBox="0 0 400 400" ${svgAttrs}><circle cx="400" cy="0" r="120"/><circle cx="400" cy="0" r="210"/><circle cx="400" cy="0" r="300"/><circle cx="400" cy="0" r="390"/></svg>
        <dl class="stats">${(featured.stats ?? [])
          .map((s) => {
            const trust = /trustpilot/i.test(s.label)
            const value = trust
              ? `<a class="stat-link" ${external(trustpilot)}>${s.value}<span class="stars" aria-hidden="true">${icon.star.repeat(5)}</span></a>`
              : s.value
            return `<div class="stat${trust ? " stat-trust" : ""}"><dt>${s.label}</dt><dd>${value}</dd></div>`
          })
          .join("")}</dl>
      </div>
    </article>`
    : ""

  const grid = rest
    .map(
      (item, i) => `<article class="proj" data-reveal style="--row:${i + 1}" aria-labelledby="proj-${item.id}">
        ${motif(item)}
        <div class="proj-body">
          <p class="proj-summary">${item.summary}</p>
          <h3 class="proj-name" id="proj-${item.id}">${item.name}</h3>
          <p class="proj-desc">${item.description}</p>
          ${ai(item)}
          ${stack(item.stack)}
          ${projectLinks(item, p.linksLabel)}
        </div>
      </article>`,
    )
    .join("")

  const legend = (Object.keys(p.legend) as AiShare[]).map((k) => `<li>${shareBadge(k, t)}</li>`).join("")
  return `<section class="sec projects" id="projects" aria-labelledby="projects-title">
  <div class="wrap">
    <div class="head-row">
      ${sectionHead("projects", 6, p.kicker, p.title, p.lead)}
      <ul class="share-legend" data-reveal>${legend}</ul>
    </div>
    ${feat}
    <div class="proj-grid">${grid}</div>
  </div>
</section>`
}

// ------------------------------------------------------------ experience

function experience(ctx: RenderContext): string {
  const e = ctx.t.experience
  const items = e.items
    .map(
      (item) => `<li class="exp-item" data-reveal>
        <p class="exp-period">${item.period}</p>
        <div class="exp-main">
          <h3 class="exp-role">${item.role}</h3>
          <p class="exp-org">${item.orgUrl ? `<a ${external(item.orgUrl)}>${item.org}${icon.external}</a>` : item.org}</p>
          <p class="exp-desc">${item.description}</p>
          <ul class="tags">${item.tags.map((tag) => `<li>${tag}</li>`).join("")}</ul>
        </div>
      </li>`,
    )
    .join("")
  return `<section class="sec experience band-sand" id="experience" aria-labelledby="experience-title">
  <div class="wrap exp-grid">
    <div class="exp-aside">
      ${sectionHead("experience", 7, e.kicker, e.title, e.lead)}
      <dl class="exp-facts" data-reveal>
        <div><dt>${e.education.label}</dt><dd>${e.education.text}</dd></div>
        <div><dt>${e.languages.label}</dt><dd>${e.languages.text}</dd></div>
      </dl>
      <div class="exp-links" data-reveal>
        <a class="btn btn-soft" ${external(person.linkedin)}>${e.linkedinCta}${icon.external}</a>
        <a class="btn btn-soft" ${external(person.github)}>${e.githubCta}${icon.external}</a>
      </div>
    </div>
    <ol class="exp-list">${items}</ol>
  </div>
</section>`
}

// --------------------------------------------------------------- toolbox

function freqMark(freq: Frequency): string {
  return `<span class="freq" data-freq="${freq}" aria-hidden="true"></span>`
}

function toolbox(ctx: RenderContext): string {
  const tb = ctx.t.toolbox
  const legend = (Object.keys(tb.legend) as Frequency[])
    .map((f) => `<li>${freqMark(f)}${tb.legend[f]}</li>`)
    .join("")
  const groups = tb.groups
    .map((g, gi) => {
      const items = g.items
        .map((item) =>
          item.freq
            ? `<li class="tool" data-freq="${item.freq}">${freqMark(item.freq)}${item.name}<span class="sr-only"> (${tb.legend[item.freq]})</span></li>`
            : `<li class="tool">${item.name}</li>`,
        )
        .join("")
      return `<section class="tool-group" data-reveal aria-labelledby="tg-${gi}"><h3 class="tool-group-title" id="tg-${gi}">${g.name}</h3><ul class="tools">${items}</ul></section>`
    })
    .join("")
  return `<section class="sec toolbox" id="toolbox" aria-labelledby="toolbox-title">
  <div class="wrap">
    <div class="head-row">
      ${sectionHead("toolbox", 8, tb.kicker, tb.title, tb.lead)}
      <ul class="freq-legend" data-reveal>${legend}</ul>
    </div>
    <div class="tool-groups">${groups}</div>
    <p class="tool-note">${tb.note}</p>
  </div>
</section>`
}

// --------------------------------------------------------------- contact

function contactMap(ctx: RenderContext): string {
  const c = ctx.t.contact
  const cx = 200
  const cy = 180
  const labelPos: Record<string, { dx: number; dy: number; anchor: "start" | "end" }> = {
    Stockholm: { dx: 8, dy: -6, anchor: "start" },
    Södertälje: { dx: 8, dy: 12, anchor: "start" },
    Strängnäs: { dx: 7, dy: -7, anchor: "start" },
    Eskilstuna: { dx: -7, dy: -6, anchor: "end" },
    Västerås: { dx: 10, dy: 4, anchor: "start" },
    Katrineholm: { dx: -8, dy: 4, anchor: "end" },
    Norrköping: { dx: -8, dy: 4, anchor: "end" },
    Linköping: { dx: 8, dy: 12, anchor: "start" },
  }
  const places = mapPlaces
    .filter((p) => !p.home)
    .map((p) => {
      const l = labelPos[p.name] ?? { dx: 7, dy: 4, anchor: "start" as const }
      return `<g class="place${p.edge ? " is-edge" : ""}"><circle cx="${p.x}" cy="${p.y}" r="${p.edge ? 4.5 : 3.4}"/><text x="${p.x + l.dx}" y="${p.y + l.dy}" text-anchor="${l.anchor}">${p.name}</text></g>`
    })
    .join("")
  const home = mapPlaces.find((p) => p.home) ?? { name: "Nyköping", x: cx, y: cy }
  const arc = (r: number) => `M${cx - r} ${cy} A${r} ${r} 0 0 0 ${cx + r} ${cy}`
  const rays = [-58, -40, -22, 24, 156, 204]
    .map((deg) => {
      const rad = (deg * Math.PI) / 180
      const r1 = mapRings.far + 10
      const r2 = mapRings.far + 64
      return `<path d="M${(cx + r1 * Math.cos(rad)).toFixed(1)} ${(cy + r1 * Math.sin(rad)).toFixed(1)} L${(cx + r2 * Math.cos(rad)).toFixed(1)} ${(cy + r2 * Math.sin(rad)).toFixed(1)}"/>`
    })
    .join("")

  return `<figure class="map-card" data-reveal>
    <figcaption class="map-title">${c.mapTitle}</figcaption>
    <div class="map-frame">
      <svg class="map" viewBox="0 0 400 360" role="img" aria-labelledby="map-svg-title">
        <title id="map-svg-title">${c.mapTitle}: ${home.name}, ${c.mapLabels.near}, ${c.mapLabels.far}. ${c.mapLabels.remote}.</title>
        <defs>
          <path id="ring-near-arc" d="${arc(mapRings.near + 6)}"/>
          <path id="ring-far-arc" d="${arc(mapRings.far - 12)}"/>
        </defs>
        <rect class="map-sea" width="400" height="360"/>
        <path class="map-land" d="M0 0h352c-4 18-14 30-30 40-10 8-6 22-18 30-14 10-30 10-36 26-6 14-22 18-30 30-8 10-14 22-30 30-12 6-14 16-26 22-14 8-30 8-40 20-12 12-14 26-26 38-10 12-16 30-22 48-4 16-10 28-12 56H0Z"/>
        <path class="map-lake" d="M152 52c14-10 34-6 48-10 16-4 28-12 46-8 14 3 30 2 42 10 6 4 2 10-6 10-14 0-24 6-38 8-18 2-30-4-46 0-14 4-30 6-42 2-8-3-10-8-4-12Z"/>
        <g class="map-rays">${rays}</g>
        <circle class="ring ring-far" cx="${cx}" cy="${cy}" r="${mapRings.far}"/>
        <circle class="ring ring-near" cx="${cx}" cy="${cy}" r="${mapRings.near}"/>
        <text class="ring-label"><textPath href="#ring-near-arc" startOffset="50%" text-anchor="middle">${c.mapLabels.near}</textPath></text>
        <text class="ring-label"><textPath href="#ring-far-arc" startOffset="50%" text-anchor="middle">${c.mapLabels.far}</textPath></text>
        <text class="map-sea-label" x="318" y="252" text-anchor="middle">${c.mapLabels.sea}</text>
        ${places}
        <g class="map-home">
          <circle class="home-pulse" cx="${home.x}" cy="${home.y}" r="10"/>
          <circle class="home-pulse home-pulse-2" cx="${home.x}" cy="${home.y}" r="10"/>
          <circle class="home-dot" cx="${home.x}" cy="${home.y}" r="9"/>
          <circle class="home-core" cx="${home.x}" cy="${home.y}" r="3.4"/>
          <text class="home-label" x="${home.x + 14}" y="${home.y + 20}">${home.name}</text>
        </g>
      </svg>
      <p class="remote-pill">${icon.globe}<span>${c.mapLabels.remote}</span></p>
    </div>
  </figure>`
}

function contact(ctx: RenderContext): string {
  const c = ctx.t.contact
  return `<section class="sec contact band-sky" id="contact" aria-labelledby="contact-title">
  <div class="wrap contact-grid">
    <div class="contact-copy">
      ${sectionHead("contact", 9, c.kicker, c.title, c.lead)}
      <div class="mail" data-reveal>
        <a class="btn btn-primary btn-xl" href="${ctx.mailto}">${icon.mail}${c.emailCta}${icon.arrow}</a>
        <a class="mail-addr" href="${ctx.mailto}">${person.email}</a>
      </div>
      <dl class="contact-rows" data-reveal>${c.rows.map((r) => `<div><dt>${r.label}</dt><dd>${r.value}</dd></div>`).join("")}</dl>
      <p class="elsewhere" data-reveal><span>${c.elsewhere}</span><a class="link-pill" ${external(person.linkedin)}>LinkedIn${icon.external}</a><a class="link-pill" ${external(person.github)}>GitHub${icon.external}</a></p>
    </div>
    ${contactMap(ctx)}
  </div>
</section>`
}

function colophon(ctx: RenderContext): string {
  const c = ctx.t.colophon
  return `<aside class="wrap colophon" aria-labelledby="colophon-title">
  <div class="colo-card" data-reveal>
    <svg class="colo-mark" viewBox="0 0 80 80" ${svgAttrs}><ellipse cx="40" cy="40" rx="34" ry="24"/><ellipse cx="40" cy="40" rx="22" ry="34" transform="rotate(30 40 40)"/><circle class="cm-core" cx="40" cy="40" r="7"/><circle class="cm-a" cx="74" cy="40" r="4"/><circle class="cm-b" cx="23" cy="10" r="3.5"/><circle class="cm-c" cx="20" cy="60" r="3.5"/></svg>
    <div class="colo-text">
      <h2 class="colo-title" id="colophon-title">${c.title}</h2>
      <p>${c.text}</p>
    </div>
    <a class="btn btn-soft" ${external(person.sourceCode)}>${c.linkLabel}${icon.external}</a>
  </div>
</aside>`
}

// ------------------------------------------------------------------ uses

function uses(ctx: RenderContext): string {
  const u = ctx.t.uses
  const groups = u.groups
    .map(
      (g, i) => `<section class="uses-group" data-reveal aria-labelledby="ug-${i}">
      <h2 class="uses-group-title" id="ug-${i}"><span class="ug-num" aria-hidden="true">${pad(i + 1)}</span>${g.title}</h2>
      <dl class="uses-list">${g.items.map((item) => `<div><dt>${item.name}</dt><dd>${item.description}</dd></div>`).join("")}</dl>
    </section>`,
    )
    .join("")
  return `<main id="main" class="uses-page" tabindex="-1">
  <header class="wrap uses-hero">
    <svg class="uses-orbits" viewBox="0 0 600 400" ${svgAttrs}><ellipse cx="300" cy="200" rx="290" ry="180"/><ellipse cx="300" cy="200" rx="200" ry="124"/><circle class="uo-core" cx="300" cy="200" r="10"/><circle class="uo-a" cx="590" cy="200" r="7"/><circle class="uo-b" cx="160" cy="92" r="6"/><circle class="uo-c" cx="210" cy="356" r="6"/></svg>
    <p class="kicker">${u.kicker}</p>
    <h1 class="uses-title">${u.title}</h1>
    <p class="sec-lead">${u.lead}</p>
    <p class="uses-updated">${u.updated}</p>
  </header>
  <div class="wrap uses-groups">${groups}</div>
  <p class="wrap uses-back"><a class="btn btn-soft" href="${ctx.paths.home}">${icon.back}${u.back}</a></p>
</main>`
}

// ---------------------------------------------------------------- variant

const variant: Variant = {
  themeColor: { light: "#FBF8F3", dark: "#0F1C26" },
  render(ctx) {
    if (ctx.page === "uses") {
      return {
        bodyClass: "orchestra page-uses",
        body: `${header(ctx)}\n${uses(ctx)}\n${footer(ctx)}`,
      }
    }
    return {
      bodyClass: "orchestra page-home",
      head: `<link rel="preload" href="${person.headshot}" as="image">`,
      body: `${header(ctx)}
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
</main>
${colophon(ctx)}
${footer(ctx)}`,
    }
  },
}

export default variant
