// "Terminal": Swiss editorial typography on warm paper, with a terminal
// multiplexer, process tables and lint reports as the recurring motifs.

import {
  mapPlaces,
  mapRings,
  person,
  type AgentThread,
  type AiShare,
  type Frequency,
  type Lang,
  type ThreadStatus,
} from "../../content.ts"
import { esc, type RenderContext, type Variant } from "../../shared/site.ts"

// Decorative microcopy that is not part of content.ts, in both languages.
const micro = {
  en: {
    navLabel: "Main",
    session: "joakim",
    host: "nyköping",
    threadsLabel: "Agent threads right now",
    feedTitle: "feed",
    feedName: "flow state",
    feedCam: "cam 01 · desk · night",
    pause: "Pause animations",
    prompt: "whoami",
    taskCount: "Tasks",
    table: { n: "#", kind: "Kind", task: "Task", agent: "Agent", branch: "Branch", status: "Status", progress: "Progress" },
    lintCmd: "agents lint --strict ./workflow",
    warning: "warning",
    fix: "fix",
    lintSummary: (n: number) => `${n} warnings · ${n} fixed · 0 ignored`,
    policyFile: "ai-policy.md",
    shareLabel: "Written by agents",
    stackLabel: "Stack",
    toolsCmd: "ls -l ~/toolbox",
    total: "total",
    mailLabel: "E-mail",
    man: {
      page: "USES(1)",
      manual: "Joakim's Manual",
      name: "NAME",
      synopsis: "SYNOPSIS",
      description: "DESCRIPTION",
      seeAlso: "SEE ALSO",
    },
    sectionOf: "of",
  },
  sv: {
    navLabel: "Huvudmeny",
    session: "joakim",
    host: "nyköping",
    threadsLabel: "Agenttrådar just nu",
    feedTitle: "flöde",
    feedName: "flow state",
    feedCam: "kam 01 · skrivbord · natt",
    pause: "Pausa animationer",
    prompt: "whoami",
    taskCount: "Uppgifter",
    table: { n: "#", kind: "Typ", task: "Uppgift", agent: "Agent", branch: "Gren", status: "Status", progress: "Förlopp" },
    lintCmd: "agents lint --strict ./arbetssatt",
    warning: "varning",
    fix: "åtgärd",
    lintSummary: (n: number) => `${n} varningar · ${n} åtgärdade · 0 ignorerade`,
    policyFile: "ai-policy.md",
    shareLabel: "Skrivet av agenter",
    stackLabel: "Stack",
    toolsCmd: "ls -l ~/verktyg",
    total: "totalt",
    mailLabel: "E-post",
    man: {
      page: "USES(1)",
      manual: "Joakims manual",
      name: "NAMN",
      synopsis: "SAMMANFATTNING",
      description: "BESKRIVNING",
      seeAlso: "SE ÄVEN",
    },
    sectionOf: "av",
  },
} satisfies Record<Lang, unknown>
type Micro = (typeof micro)["en"]

const svgAttrs = 'aria-hidden="true" focusable="false"'
const icon = {
  down: `<svg class="i" viewBox="0 0 16 16" ${svgAttrs}><path d="M8 2v11M3.5 8.5 8 13l4.5-4.5"/></svg>`,
  right: `<svg class="i" viewBox="0 0 16 16" ${svgAttrs}><path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5"/></svg>`,
  up: `<svg class="i" viewBox="0 0 16 16" ${svgAttrs}><path d="M8 14V3M3.5 7.5 8 3l4.5 4.5"/></svg>`,
  ext: `<svg class="i i--ext" viewBox="0 0 16 16" ${svgAttrs}><path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6"/></svg>`,
  warn: `<svg class="i" viewBox="0 0 16 16" ${svgAttrs}><path d="M8 1.75 15 14.25H1z"/><path d="M8 6.25v4M8 11.75v1.25"/></svg>`,
  check: `<svg class="i" viewBox="0 0 16 16" ${svgAttrs}><path d="M2.5 8.5 6 12l7.5-8"/></svg>`,
  theme: `<svg class="i i--theme" viewBox="0 0 16 16" ${svgAttrs}><rect x="2" y="2" width="12" height="12"/><path class="fill" d="M8 2h6v12H8z"/></svg>`,
  pause: `<svg class="i i--pause" viewBox="0 0 16 16" ${svgAttrs}><path class="fill" d="M4 3h3v10H4zM9 3h3v10H9z"/></svg><svg class="i i--play" viewBox="0 0 16 16" ${svgAttrs}><path class="fill" d="M4 2.5v11l9-5.5z"/></svg>`,
}

const pad = (n: number) => String(n).padStart(2, "0")
const ext = 'target="_blank" rel="noopener"'
const agentCmd = (agent: AgentThread["agent"]) =>
  agent === "Claude Code" ? "claude" : agent === "Codex" ? "codex" : "t3"
/** Lets a long e-mail address break after "@" and before the domain ending. */
const breakable = (email: string) => email.replace("@", "@<wbr>").replace(/\.(?=[^.]+$)/, "<wbr>.")

function sectionHead(o: { id: string; n: string; kicker: string; title: string; lead?: string; m: Micro }): string {
  return `<header class="shead" data-reveal>
  <p class="shead__rule" aria-hidden="true"><span>§${o.n}</span><span>#${o.id}</span></p>
  <p class="shead__n" aria-hidden="true">${o.n}</p>
  <div class="shead__text">
    <p class="kicker"><span class="kicker__n">${o.n}</span> — ${o.kicker}</p>
    <h2 id="${o.id}-title" class="shead__title">${o.title}</h2>
    ${o.lead ? `<p class="shead__lead">${o.lead}</p>` : ""}
  </div>
</header>`
}

/** A row of cells drawn like ▓▓▓▓░░░, decorative (the percentage is printed next to it). */
function cells(progress: number, n: number): string {
  return `<span class="cells" style="--n:${n};--on:${Math.round(progress * n)}" aria-hidden="true" data-cells></span>`
}

// ─── Header ──────────────────────────────────────────────────────────────

function header(ctx: RenderContext, m: Micro): string {
  const { t } = ctx
  const base = ctx.page === "home" ? "" : ctx.paths.home
  const nav: [string, string, string][] = [
    ["workflow", "01", t.ui.nav.workflow],
    ["projects", "05", t.ui.nav.projects],
    ["experience", "06", t.ui.nav.experience],
    ["toolbox", "07", t.ui.nav.toolbox],
    ["contact", "08", t.ui.nav.contact],
  ]
  const usesCurrent = ctx.page === "uses" ? ' aria-current="page"' : ""
  return `<a class="skip" href="#main">${t.ui.skipToContent}</a>
<header class="site-header" id="top" data-header>
  <div class="site-header__inner">
    <a class="brand" href="${ctx.paths.home}">
      <span class="brand__mark" aria-hidden="true">${person.initials}</span>
      <span class="brand__name">${person.name}</span>
    </a>
    <nav class="nav" id="site-nav" aria-label="${esc(m.navLabel)}">
      <ul class="nav__list">
        ${nav
          .map(
            ([id, n, label]) =>
              `<li><a href="${base}#${id}" data-nav="${id}"><span class="nav__n" aria-hidden="true">${n}</span>${label}</a></li>`,
          )
          .join("")}
        <li><a href="${ctx.paths.uses}"${usesCurrent}><span class="nav__n" aria-hidden="true">~/</span>${t.ui.nav.uses}</a></li>
      </ul>
    </nav>
    <div class="tools-bar">
      <a class="pill" href="${base}#contact"><span class="live" aria-hidden="true"></span>${t.ui.available}</a>
      <a class="lang" href="${ctx.paths.switchLanguage}" hreflang="${ctx.otherLang}" lang="${ctx.otherLang}" aria-label="${esc(t.ui.switchLanguage)}">${t.ui.otherLanguageShort}</a>
      <button type="button" class="icon-btn" data-theme-toggle aria-label="${esc(t.ui.themeToggle)}">${icon.theme}</button>
      <button type="button" class="menu-btn" data-menu-toggle aria-expanded="false" aria-controls="site-nav" data-open-label="${esc(t.ui.menu)}" data-close-label="${esc(t.ui.closeMenu)}"><span class="menu-btn__icon" aria-hidden="true"></span><span class="menu-btn__label">${t.ui.menu}</span></button>
    </div>
  </div>
</header>`
}

// ─── Hero ────────────────────────────────────────────────────────────────

function feedPane(m: Micro): string {
  // The future flow-state video goes in .feed__media (object-fit: cover);
  // until then a line drawing stands in for it.
  const panels = [
    [36, 46, 92, 58, 1],
    [358, 30, 86, 52, 2],
    [22, 168, 76, 50, 3],
    [384, 128, 74, 86, 4],
    [104, 236, 70, 40, 5],
    [330, 236, 96, 44, 6],
  ]
  return `<div class="pane pane--feed">
  <div class="pane__bar"><span class="pane__id">◉</span><span class="pane__agent">${m.feedTitle}</span><span class="pane__branch">${m.feedName}</span><span class="pane__rec"><span class="rec-dot"></span>REC</span></div>
  <div class="feed">
    <div class="feed__media">
      <svg class="feed__art" viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice" ${svgAttrs}>
        <defs>
          <pattern id="feed-dots" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="1" height="1" class="feed__dot"/></pattern>
        </defs>
        <rect width="480" height="300" fill="url(#feed-dots)"/>
        <g class="feed__window">
          <rect x="44" y="58" width="96" height="120"/>
          <path d="M92 58v120M44 118h96"/>
        </g>
        <g class="feed__panels">
          ${panels
            .map(
              ([x, y, w, h, i]) => `<g class="drift drift--${i}${i === 2 ? " is-signal" : ""}">
            <rect x="${x}" y="${y}" width="${w}" height="${h}"/>
            <path d="M${x + 8} ${y + 12}h${Math.round(w * 0.55)}M${x + 8} ${y + 22}h${Math.round(w * 0.7)}M${x + 8} ${y + 32}h${Math.round(w * 0.4)}"/>
          </g>`,
            )
            .join("")}
        </g>
        <g class="feed__desk">
          <rect class="feed__screen" x="168" y="96" width="144" height="88"/>
          <path class="feed__code" d="M180 110h40M180 120h70M188 130h52M188 140h84M180 150h36M188 160h60M180 170h46"/>
          <rect class="feed__screen feed__screen--side" x="322" y="112" width="64" height="62"/>
          <path class="feed__code feed__code--side" d="M330 124h30M330 134h44M330 144h22M330 154h36"/>
          <path class="feed__line" d="M40 232h400M234 184v40M210 224h60"/>
        </g>
        <path class="feed__person" d="M240 150c13 0 22 10 22 23 0 9-4 16-10 20 22 5 40 18 48 40l10 67H170l10-67c8-22 26-35 48-40-6-4-10-11-10-20 0-13 9-23 22-23z"/>
      </svg>
    </div>
    <span class="feed__corner feed__corner--tl" aria-hidden="true"></span>
    <span class="feed__corner feed__corner--br" aria-hidden="true"></span>
    <span class="feed__label feed__label--cam">${m.feedCam}</span>
    <span class="feed__label feed__label--time"><span data-clock>--:--:--</span></span>
  </div>
</div>`
}

function agentPane(thread: AgentThread, index: number, ctx: RenderContext): string {
  const { t } = ctx
  const typingStatus: ThreadStatus = thread.status === "planning" ? "planning" : "running"
  return `<div class="pane pane--agent${index === 0 ? " is-active" : ""}" data-pane data-progress="${thread.progress}" data-status="${thread.status}" data-final-label="${esc(t.ui.threadStatus[thread.status])}" data-typing-status="${typingStatus}" data-typing-label="${esc(t.ui.threadStatus[typingStatus])}">
  <div class="pane__bar"><span class="pane__id">${index}</span><span class="pane__agent">${thread.agent}</span><span class="pane__branch">${thread.branch}</span><span class="status" data-status="${thread.status}" data-pane-status>${t.ui.threadStatus[thread.status]}</span></div>
  <div class="pane__body">
    <ol class="pane__lines">${thread.lines.map((line) => `<li data-line>${line}</li>`).join("")}</ol>
    <p class="pane__progress">${cells(thread.progress, 14)}<span class="pane__pct" data-pct>${Math.round(thread.progress * 100)}%</span></p>
  </div>
</div>`
}

function multiplexer(ctx: RenderContext, m: Micro): string {
  const { t } = ctx
  const threads = t.hero.threads
  return `<figure class="mux" data-mux>
  <figcaption class="sr-only">${m.threadsLabel}</figcaption>
  <ul class="sr-only">${threads
    .map(
      (th) =>
        `<li>${th.agent}, ${th.branch}, ${t.ui.threadStatus[th.status]}, ${Math.round(th.progress * 100)}%: ${th.lines.join(". ")}</li>`,
    )
    .join("")}</ul>
  <div class="mux__panes" aria-hidden="true">
    ${feedPane(m)}
    ${threads.map((th, i) => agentPane(th, i, ctx)).join("")}
  </div>
  <div class="mux__status">
    <span class="mux__session" aria-hidden="true">[${m.session}]</span>
    <ol class="mux__windows" aria-hidden="true">${threads
      .map((th, i) => `<li data-win${i === 0 ? ' class="is-active"' : ""}>${i}:${agentCmd(th.agent)}</li>`)
      .join("")}</ol>
    <button type="button" class="mux__pause" data-motion-toggle aria-pressed="false" aria-label="${esc(m.pause)}">${icon.pause}</button>
    <span class="mux__clock" aria-hidden="true"><span class="mux__host">"${m.host}"</span> <span data-clock>--:--:--</span> <span data-tz>CET</span> <span data-date></span></span>
  </div>
</figure>`
}

function hero(ctx: RenderContext, m: Micro): string {
  const { t } = ctx
  const lines = t.hero.titleLines
  return `<section class="hero" aria-labelledby="hero-title">
  <div class="hero__meta">
    <p class="chip"><span class="live" aria-hidden="true"></span>${t.hero.availability}</p>
    <p class="hero__disciplines">${t.hero.disciplines}</p>
  </div>
  <h1 id="hero-title" class="hero__title" data-fit>
    ${lines
      .map(
        (line, i) =>
          `<span class="hl-row${i === 2 ? " hl-row--em" : ""}"><span class="hl__ln" aria-hidden="true">${pad(i + 1)}</span><span class="hl" data-fit-line style="font-stretch:${defaultStretch(line)}%">${line}${i === 2 ? '<span class="hl__cursor" aria-hidden="true"></span>' : ""}</span></span>`,
      )
      .join(" ")}
  </h1>
  <div class="hero__copy">
    <div class="hero__lead">
      <p class="prompt" aria-hidden="true"><span class="prompt__ps">${m.session}@${m.host}:~$</span> ${m.prompt}</p>
      <p class="lead">${t.hero.lead}</p>
    </div>
    <div class="hero__ctas">
      <a class="key key--primary" href="#workflow"><span class="key__ps" aria-hidden="true">$</span>${t.hero.primaryCta}<kbd aria-hidden="true">${icon.down}</kbd></a>
      <a class="key" href="#contact"><span class="key__ps" aria-hidden="true">$</span>${t.hero.secondaryCta}<kbd aria-hidden="true">${icon.right}</kbd></a>
    </div>
  </div>
  ${multiplexer(ctx, m)}
</section>`
}

/** A first guess at the width axis per line before the client fits it exactly. */
function defaultStretch(line: string): number {
  return Math.round(Math.min(125, Math.max(62, 1500 / line.length)))
}

// ─── Approach ────────────────────────────────────────────────────────────

function approach(ctx: RenderContext, m: Micro): string {
  const a = ctx.t.approach
  return `<section id="approach" class="section section--approach" aria-labelledby="approach-title">
  ${sectionHead({ id: "approach", n: "00", kicker: a.kicker, title: a.title, lead: a.lead, m })}
  <div class="scale" data-reveal style="--stops:${a.scale.length};--me:${a.meIndex}">
    <div class="scale__ruler" aria-hidden="true">
      <span class="scale__ticks"></span>
      <span class="scale__range"></span>
      <span class="scale__caret">${a.meLabel}</span>
    </div>
    <ol class="scale__stops">
      ${a.scale
        .map(
          (stop, i) => `<li class="scale__stop${i === a.meIndex ? " is-me" : ""}"${i === a.meIndex ? ' aria-current="true"' : ""}>
        <span class="scale__n" aria-hidden="true">${pad(i)}</span>
        ${i === a.meIndex ? `<span class="scale__me">${a.meLabel}</span>` : ""}
        <h3 class="scale__label">${stop.label}</h3>
        <p class="scale__note">${stop.note}</p>
      </li>`,
        )
        .join("")}
    </ol>
  </div>
</section>`
}

// ─── Workflow ────────────────────────────────────────────────────────────

function workflow(ctx: RenderContext, m: Micro): string {
  const w = ctx.t.workflow
  const counts = new Map<ThreadStatus, number>()
  for (const row of w.board) counts.set(row.status, (counts.get(row.status) ?? 0) + 1)
  const order: ThreadStatus[] = ["running", "review", "planning", "done"]
  return `<section id="workflow" class="section" aria-labelledby="workflow-title">
  ${sectionHead({ id: "workflow", n: "01", kicker: w.kicker, title: w.title, lead: w.lead, m })}
  <ol class="log">
    ${w.steps
      .map(
        (step, i) => `<li class="log__item" data-reveal>
      <details class="log__details"${i === 0 ? " open" : ""}>
        <summary class="log__summary">
          <span class="log__n" aria-hidden="true">${pad(i + 1)}</span>
          <span class="who" data-who="${step.who}">${w.whoLabels[step.who]}</span>
          <h3 class="log__title">${step.title}</h3>
          <span class="log__sum">${step.summary}</span>
          <span class="toggle" aria-hidden="true"></span>
        </summary>
        <div class="log__body">
          <p class="diff__meta" aria-hidden="true">step ${pad(i + 1)} · ${w.whoLabels[step.who]} · ${step.title}</p>
          <p class="log__detail">${step.detail}</p>
          <div class="diff">
            <p class="diff__hunk">@@ ${w.exampleLabel} @@</p>
            <p class="diff__add">${step.example}</p>
          </div>
        </div>
      </details>
    </li>`,
      )
      .join("")}
  </ol>
  <div class="board" data-reveal>
    <div class="board__head">
      <h3 class="board__title">${w.boardTitle}</h3>
      <p class="board__lead">${w.boardLead}</p>
    </div>
    <p class="board__summary"><span>${m.taskCount}: <strong>${w.board.length}</strong></span>${order
      .filter((s) => counts.get(s))
      .map((s) => `<span class="status" data-status="${s}">${counts.get(s)} ${ctx.t.ui.threadStatus[s]}</span>`)
      .join("")}</p>
    <table class="ps">
      <thead><tr>
        <th scope="col" class="ps__n">${m.table.n}</th>
        <th scope="col">${m.table.task}</th>
        <th scope="col" class="ps__kind">${m.table.kind}</th>
        <th scope="col" class="ps__agent">${m.table.agent}</th>
        <th scope="col" class="ps__branch">${m.table.branch}</th>
        <th scope="col">${m.table.status}</th>
        <th scope="col" class="ps__prog">${m.table.progress}</th>
      </tr></thead>
      <tbody>
        ${w.board
          .map(
            (row, i) => `<tr data-status="${row.status}">
          <td class="ps__n">${pad(i + 1)}</td>
          <td class="ps__task"><strong>${row.title}</strong><span class="ps__log">${row.lines[0] ?? ""}</span></td>
          <td class="ps__kind">${row.kind}</td>
          <td class="ps__agent">${row.agent}</td>
          <td class="ps__branch">${row.branch}</td>
          <td class="ps__status"><span class="status" data-status="${row.status}">${ctx.t.ui.threadStatus[row.status]}</span></td>
          <td class="ps__prog"><span class="ps__bar">${cells(row.progress, 20)}<span class="ps__pct">${Math.round(row.progress * 100)}%</span></span></td>
        </tr>`,
          )
          .join("")}
      </tbody>
    </table>
  </div>
</section>`
}

// ─── About ───────────────────────────────────────────────────────────────

function about(ctx: RenderContext, m: Micro): string {
  const j = ctx.t.journey
  const last = j.items.length - 1
  return `<section id="about" class="section" aria-labelledby="about-title">
  ${sectionHead({ id: "about", n: "02", kicker: j.kicker, title: j.title, lead: j.lead, m })}
  <div class="about">
    <figure class="portrait" data-reveal>
      <div class="portrait__frame">
        <span class="portrait__img" role="img" aria-label="${esc(j.photoAlt)}"></span>
      </div>
      <figcaption class="portrait__cap"><span>${person.name}</span><span>${ctx.t.person.role} · ${ctx.t.person.location}</span></figcaption>
    </figure>
    <div class="about__body">
      <ol class="gitlog" data-reveal>
        ${j.items
          .map(
            (item, i) => `<li class="gitlog__item${item.highlight ? " is-hl" : ""}">
          <span class="gitlog__node" aria-hidden="true"></span>
          <span class="gitlog__when">${item.when}${i === last ? ' <span class="gitlog__head" aria-hidden="true">HEAD</span>' : ""}</span>
          <span class="gitlog__text">${item.text}</span>
        </li>`,
          )
          .join("")}
      </ol>
      <p class="about__personal" data-reveal>${j.personal}</p>
    </div>
    <blockquote class="pull" data-reveal><p>${j.quote}</p><footer aria-hidden="true">— ${person.name}</footer></blockquote>
  </div>
</section>`
}

// ─── Pitfalls ────────────────────────────────────────────────────────────

function pitfalls(ctx: RenderContext, m: Micro): string {
  const p = ctx.t.pitfalls
  return `<section id="pitfalls" class="section" aria-labelledby="pitfalls-title">
  ${sectionHead({ id: "pitfalls", n: "03", kicker: p.kicker, title: p.title, lead: p.lead, m })}
  <div class="lint">
    <p class="lint__cmd" aria-hidden="true"><span class="ps1">$</span> ${m.lintCmd}</p>
    <ol class="lint__list">
      ${p.items
        .map(
          (item, i) => `<li class="lint__item" data-reveal>
        <span class="lint__ln" aria-hidden="true">${pad(i + 1)}</span>
        <div class="lint__warn">
          <p class="tag tag--warn">${icon.warn}${m.warning}</p>
          <h3 class="lint__title">${item.title}</h3>
          <p class="lint__quote"><q>${item.quote}</q></p>
        </div>
        <div class="lint__fix">
          <p class="tag tag--fix">${icon.check}${m.fix}</p>
          <p class="lint__answer">${item.answer}</p>
        </div>
      </li>`,
        )
        .join("")}
    </ol>
    <p class="lint__summary" aria-hidden="true">${m.lintSummary(p.items.length)}</p>
  </div>
</section>`
}

// ─── AI stance ───────────────────────────────────────────────────────────

function aiStance(ctx: RenderContext, m: Micro): string {
  const a = ctx.t.aiStance
  const [first, ...rest] = a.paragraphs
  return `<section id="ai" class="section section--inverse inverse" aria-labelledby="ai-title">
  ${sectionHead({ id: "ai", n: "04", kicker: a.kicker, title: a.title, m })}
  <div class="ai">
    <div class="ai__text" data-reveal>
      <p class="ai__first">${first}</p>
      ${rest.map((para) => `<p class="ai__statement">${para}</p>`).join("")}
    </div>
    <div class="file" data-reveal>
      <p class="file__bar" aria-hidden="true"><span>${m.policyFile}</span><span>${a.points.length} / ${a.points.length}</span></p>
      <div class="file__body">
        <h3 class="file__title"><span class="md" aria-hidden="true">## </span>${a.pointsTitle}</h3>
        <ul class="checks">
          ${a.points.map((pt) => `<li><span class="checks__box" aria-hidden="true">- [x]</span><span>${pt}</span></li>`).join("")}
        </ul>
      </div>
    </div>
  </div>
</section>`
}

// ─── Projects ────────────────────────────────────────────────────────────

function share(kind: AiShare, label: string): string {
  return `<span class="share" data-share="${kind}"><span class="share__cells" aria-hidden="true"><i></i><i></i></span>${label}</span>`
}

function projects(ctx: RenderContext, m: Micro): string {
  const p = ctx.t.projects
  const featured = p.items.find((item) => item.featured)
  const rest = p.items.filter((item) => item !== featured)
  const links = (items: { label: string; url: string }[]) =>
    items.length
      ? `<ul class="links" aria-label="${esc(p.linksLabel)}">${items
          .map((l) => `<li><a class="key key--small" href="${esc(l.url)}" ${ext}>${l.label}${icon.ext}</a></li>`)
          .join("")}</ul>`
      : ""
  const shares = Object.keys(p.legend) as AiShare[]
  return `<section id="projects" class="section" aria-labelledby="projects-title">
  ${sectionHead({ id: "projects", n: "05", kicker: p.kicker, title: p.title, lead: p.lead, m })}
  <div class="legend" data-reveal>
    <p class="legend__label">${m.shareLabel}</p>
    <ul class="legend__list">${shares.map((s) => `<li>${share(s, p.legend[s])}</li>`).join("")}</ul>
  </div>
  ${
    featured
      ? `<article class="feature" data-reveal aria-labelledby="project-${featured.id}">
    <p class="feature__n" aria-hidden="true">P${pad(1)}</p>
    <div class="feature__head">
      <h3 id="project-${featured.id}" class="feature__name">${featured.name}</h3>
      <p class="feature__summary">${featured.summary}</p>
    </div>
    ${
      featured.stats
        ? `<dl class="stats">${featured.stats
            .map((s) => {
              const value = /trustpilot/i.test(s.label)
                ? `<a href="${esc(person.trustpilot)}" ${ext}>${s.value}</a>`
                : s.value
              return `<div class="stat"><dt class="stat__label">${s.label}</dt><dd class="stat__value">${value}</dd></div>`
            })
            .join("")}</dl>`
        : ""
    }
    <div class="feature__body">
      <p class="feature__desc">${featured.description}</p>
      <div class="feature__meta">
        <p>${share(featured.aiShare, p.legend[featured.aiShare])}</p>
        <p class="note">${featured.aiNote}</p>
        <p class="stack"><span class="sr-only">${m.stackLabel}: </span>${featured.stack.join(" · ")}</p>
        ${links(featured.links)}
      </div>
    </div>
  </article>`
      : ""
  }
  <ol class="index">
    ${rest
      .map(
        (item, i) => `<li class="index__item" data-reveal>
      <details class="index__details">
        <summary class="index__summary">
          <span class="index__n" aria-hidden="true">P${pad(i + 2)}</span>
          <h3 class="index__name">${item.name}</h3>
          <span class="index__sum">${item.summary}</span>
          ${share(item.aiShare, p.legend[item.aiShare])}
          <span class="toggle" aria-hidden="true"></span>
        </summary>
        <div class="index__body">
          <p class="index__desc">${item.description}</p>
          <div class="index__meta">
            <p class="note">${item.aiNote}</p>
            <p class="stack"><span class="sr-only">${m.stackLabel}: </span>${item.stack.join(" · ")}</p>
            ${links(item.links)}
          </div>
        </div>
      </details>
    </li>`,
      )
      .join("")}
  </ol>
</section>`
}

// ─── Experience ──────────────────────────────────────────────────────────

function experience(ctx: RenderContext, m: Micro): string {
  const e = ctx.t.experience
  return `<section id="experience" class="section" aria-labelledby="experience-title">
  ${sectionHead({ id: "experience", n: "06", kicker: e.kicker, title: e.title, lead: e.lead, m })}
  <ol class="cv">
    ${e.items
      .map(
        (item, i) => `<li class="cv__item" data-reveal>
      <p class="cv__period">${i === 0 ? '<span class="live" aria-hidden="true"></span>' : ""}${item.period}</p>
      <div class="cv__head">
        <h3 class="cv__role">${item.role}</h3>
        <p class="cv__org">${item.orgUrl ? `<a href="${esc(item.orgUrl)}" ${ext}>${item.org}${icon.ext}</a>` : item.org}</p>
      </div>
      <p class="cv__desc">${item.description}</p>
      <ul class="tags">${item.tags.map((tag) => `<li>${tag}</li>`).join("")}</ul>
    </li>`,
      )
      .join("")}
  </ol>
  <div class="cv__foot" data-reveal>
    <dl class="facts">
      <div><dt>${e.education.label}</dt><dd>${e.education.text}</dd></div>
      <div><dt>${e.languages.label}</dt><dd>${e.languages.text}</dd></div>
    </dl>
    <p class="cv__links">
      <a class="key" href="${esc(person.linkedin)}" ${ext}>${e.linkedinCta}${icon.ext}</a>
      <a class="key" href="${esc(person.github)}" ${ext}>${e.githubCta}${icon.ext}</a>
    </p>
  </div>
</section>`
}

// ─── Toolbox ─────────────────────────────────────────────────────────────

function toolbox(ctx: RenderContext, m: Micro): string {
  const tb = ctx.t.toolbox
  const freqs = Object.keys(tb.legend) as Frequency[]
  const total = tb.groups.reduce((sum, g) => sum + g.items.length, 0)
  return `<section id="toolbox" class="section" aria-labelledby="toolbox-title">
  ${sectionHead({ id: "toolbox", n: "07", kicker: tb.kicker, title: tb.title, lead: tb.lead, m })}
  <div class="tools" data-reveal>
    <div class="tools__bar">
      <p class="tools__cmd" aria-hidden="true"><span class="ps1">$</span> ${m.toolsCmd}<span class="tools__total">${m.total} ${total}</span></p>
      <ul class="freq-legend">${freqs
        .map((f) => `<li><span class="freq" data-freq="${f}" aria-hidden="true"></span>${tb.legend[f]}</li>`)
        .join("")}</ul>
    </div>
    <div class="tools__grid">
      ${tb.groups
        .map(
          (g, gi) => `<div class="tool-group">
        <h3 class="tool-group__name"><span class="tool-group__perm" aria-hidden="true">d</span>${g.name}<span class="tool-group__count" aria-hidden="true">${g.items.length}</span></h3>
        <ul class="tool-group__list" id="tools-${gi}">
          ${g.items
            .map((item) =>
              item.freq
                ? `<li><span class="freq" data-freq="${item.freq}" aria-hidden="true"></span><span class="tool__name">${item.name}</span><span class="sr-only"> (${tb.legend[item.freq]})</span></li>`
                : `<li><span class="freq freq--none" aria-hidden="true"></span><span class="tool__name">${item.name}</span></li>`,
            )
            .join("")}
        </ul>
      </div>`,
        )
        .join("")}
    </div>
    <p class="tools__note">${tb.note}</p>
  </div>
</section>`
}

// ─── Contact ─────────────────────────────────────────────────────────────

function map(ctx: RenderContext): string {
  const c = ctx.t.contact
  const cx = 200
  const cy = 180
  // Labels on the left half go to the left of their marker.
  const place = (p: (typeof mapPlaces)[number]) => {
    const left = p.x < cx - 20 && !p.edge
    const lx = left ? p.x - 7 : p.x + 7
    if (p.home) {
      return `<g class="map__home">
        <circle class="map__pulse" cx="${p.x}" cy="${p.y}" r="10"/>
        <rect class="map__home-mark" x="${p.x - 5}" y="${p.y - 5}" width="10" height="10"/>
        <text class="map__home-label" x="${p.x + 10}" y="${p.y + 20}">${p.name}</text>
      </g>`
    }
    return `<g class="map__place${p.edge ? " is-edge" : ""}">
        <rect x="${p.x - 2.5}" y="${p.y - 2.5}" width="5" height="5"/>
        <text x="${lx}" y="${p.y + 3.5}"${left ? ' text-anchor="end"' : ""}>${p.name}</text>
      </g>`
  }
  const remoteW = Math.round(30 + c.mapLabels.remote.length * 6.35)
  const diag = Math.SQRT1_2
  const far = mapRings.far
  const arrows = [
    [1, -1],
    [1, 1],
    [-1, 1],
    [-1, -1],
  ]
    .map(([dx, dy]) => {
      const x1 = cx + dx * diag * (far + 6)
      const y1 = cy + dy * diag * (far + 6)
      const x2 = cx + dx * diag * (far + 34)
      const y2 = cy + dy * diag * (far + 34)
      return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" marker-end="url(#map-arrow)"/>`
    })
    .join("")
  return `<figure class="map" data-reveal>
  <svg class="map__svg" viewBox="0 0 400 360" role="img" aria-labelledby="map-title">
    <title id="map-title">${c.mapTitle}</title>
    <defs>
      <pattern id="map-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" class="map__gridline"/></pattern>
      <marker id="map-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" class="map__arrowhead"/></marker>
    </defs>
    <rect width="400" height="360" fill="url(#map-grid)"/>
    <g class="map__remote">${arrows}</g>
    <circle class="map__ring map__ring--far" cx="${cx}" cy="${cy}" r="${far}"/>
    <circle class="map__ring map__ring--near" cx="${cx}" cy="${cy}" r="${mapRings.near}"/>
    <text class="map__ring-label" x="${cx}" y="${cy + mapRings.near - 6}" text-anchor="middle">${c.mapLabels.near}</text>
    <text class="map__ring-label map__ring-label--far" x="${cx}" y="${cy + far - 8}" text-anchor="middle">${c.mapLabels.far}</text>
    <text class="map__sea" x="282" y="288" text-anchor="middle">${c.mapLabels.sea}</text>
    ${mapPlaces.map(place).join("")}
    <g class="map__remote-label">
      <rect x="${398 - remoteW}" y="2" width="${remoteW}" height="20"/>
      <circle cx="${410 - remoteW}" cy="12" r="3.5"/>
      <text x="${419 - remoteW}" y="16">${c.mapLabels.remote}</text>
    </g>
  </svg>
  <figcaption class="map__cap">${c.mapTitle}</figcaption>
</figure>`
}

function contact(ctx: RenderContext, m: Micro): string {
  const c = ctx.t.contact
  return `<section id="contact" class="section" aria-labelledby="contact-title">
  ${sectionHead({ id: "contact", n: "08", kicker: c.kicker, title: c.title, lead: c.lead, m })}
  <a class="mail" href="${esc(ctx.mailto)}" data-reveal>
    <span class="mail__cta"><span class="key__ps" aria-hidden="true">$</span>${c.emailCta}${icon.right}</span>
    <span class="mail__addr" data-fit><span class="hl" data-fit-line>${breakable(person.email)}<span class="mail__cursor" aria-hidden="true"></span></span></span>
  </a>
  <div class="contact">
    <div class="contact__info" data-reveal>
      <dl class="rows">
        ${c.rows.map((r) => `<div class="rows__row"><dt>${r.label}</dt><dd>${r.value}</dd></div>`).join("")}
      </dl>
      <p class="elsewhere"><span class="elsewhere__label">${c.elsewhere}</span>
        <a class="key key--small" href="${esc(person.linkedin)}" ${ext}>LinkedIn${icon.ext}</a>
        <a class="key key--small" href="${esc(person.github)}" ${ext}>GitHub${icon.ext}</a>
      </p>
    </div>
    ${map(ctx)}
  </div>
</section>`
}

// ─── Footer ──────────────────────────────────────────────────────────────

function footer(ctx: RenderContext, m: Micro): string {
  const { t } = ctx
  return `<footer class="site-footer">
  <section class="colophon" aria-labelledby="colophon-title">
    <p class="colophon__n" aria-hidden="true">EOF</p>
    <div class="colophon__body">
      <h2 id="colophon-title" class="colophon__title">${t.colophon.title}</h2>
      <p class="colophon__text">${t.colophon.text}</p>
      <p><a class="key key--small" href="${esc(person.sourceCode)}" ${ext}>${t.colophon.linkLabel}${icon.ext}</a></p>
    </div>
  </section>
  <p class="bigname" aria-hidden="true" data-fit><span class="hl-row"><span class="hl" data-fit-line style="font-stretch:110%">${person.name}</span></span></p>
  <div class="site-footer__bar inverse">
    <p class="site-footer__tag"><span class="mux__session" aria-hidden="true">[${m.session}]</span> ${t.footer.tagline}</p>
    <p class="site-footer__rights">${t.footer.rights}</p>
    <a class="site-footer__top" href="#top">${t.ui.backToTop}${icon.up}</a>
  </div>
</footer>`
}

// ─── Pages ───────────────────────────────────────────────────────────────

function home(ctx: RenderContext, m: Micro): string {
  return `${header(ctx, m)}
<main id="main" tabindex="-1">
  ${hero(ctx, m)}
  ${approach(ctx, m)}
  ${workflow(ctx, m)}
  ${about(ctx, m)}
  ${pitfalls(ctx, m)}
  ${aiStance(ctx, m)}
  ${projects(ctx, m)}
  ${experience(ctx, m)}
  ${toolbox(ctx, m)}
  ${contact(ctx, m)}
</main>
${footer(ctx, m)}`
}

function uses(ctx: RenderContext, m: Micro): string {
  const u = ctx.t.uses
  const man = m.man
  return `${header(ctx, m)}
<main id="main" class="man" tabindex="-1">
  <p class="man__line" aria-hidden="true"><span>${man.page}</span><span>${man.manual}</span><span>${man.page}</span></p>
  <section class="man__sec man__sec--name" aria-labelledby="uses-title">
    <h2 class="man__h">${man.name}</h2>
    <div class="man__indent">
      <p class="man__name"><span class="man__cmd">${u.kicker.toLowerCase()}</span> —</p>
      <h1 id="uses-title" class="man__title">${u.title}</h1>
    </div>
  </section>
  <section class="man__sec" aria-labelledby="man-synopsis">
    <h2 class="man__h" id="man-synopsis">${man.synopsis}</h2>
    <div class="man__indent"><p class="man__lead">${u.lead}</p></div>
  </section>
  <section class="man__sec" aria-labelledby="man-description">
    <h2 class="man__h" id="man-description">${man.description}</h2>
    <div class="man__indent man__groups">
      ${u.groups
        .map(
          (g) => `<section class="man__group" data-reveal>
        <h3 class="man__gt">${g.title}</h3>
        <dl class="man__dl">
          ${g.items.map((item) => `<div class="man__item"><dt>${item.name}</dt><dd>${item.description}</dd></div>`).join("")}
        </dl>
      </section>`,
        )
        .join("")}
    </div>
  </section>
  <section class="man__sec" aria-labelledby="man-see">
    <h2 class="man__h" id="man-see">${man.seeAlso}</h2>
    <div class="man__indent">
      <p class="man__see">
        <a class="key key--primary" href="${ctx.paths.home}"><kbd aria-hidden="true">${icon.up}</kbd>${u.back}</a>
        <a class="key key--small" href="${esc(person.linkedin)}" ${ext}>linkedin(1)${icon.ext}</a>
        <a class="key key--small" href="${esc(person.github)}" ${ext}>github(1)${icon.ext}</a>
      </p>
    </div>
  </section>
  <p class="man__line man__line--foot" aria-hidden="true"><span>${u.updated}</span><span>${person.name}</span><span>${man.page}</span></p>
</main>
${footer(ctx, m)}`
}

const variant: Variant = {
  themeColor: { light: "#F3F0E8", dark: "#0E0E0E" },
  render(ctx) {
    const m = micro[ctx.lang]
    return {
      body: ctx.page === "home" ? home(ctx, m) : uses(ctx, m),
      bodyClass: `t-${ctx.page}`,
    }
  },
}

export default variant
