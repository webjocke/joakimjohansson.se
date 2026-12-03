import { initReveal, initScrolledFlag, initThemeToggle, reducedMotion } from "../../shared/client.ts"

const root = document.documentElement
root.classList.add("reveal-ready")

initThemeToggle()
initScrolledFlag(8)
initReveal()
initMenu()
initFit()
initClock()
initMultiplexer()
initScrollSpy()

// ─── Mobile menu ─────────────────────────────────────────────────────────

function initMenu(): void {
  const header = document.querySelector<HTMLElement>("[data-header]")
  const button = header?.querySelector<HTMLButtonElement>("[data-menu-toggle]")
  const label = button?.querySelector<HTMLElement>(".menu-btn__label")
  if (!header || !button || !label) return
  const set = (open: boolean) => {
    header.toggleAttribute("data-menu-open", open)
    button.setAttribute("aria-expanded", String(open))
    label.textContent = (open ? button.dataset.closeLabel : button.dataset.openLabel) ?? ""
  }
  button.addEventListener("click", () => set(!header.hasAttribute("data-menu-open")))
  header.querySelector("nav")?.addEventListener("click", (event) => {
    if ((event.target as HTMLElement).closest("a")) set(false)
  })
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.hasAttribute("data-menu-open")) {
      set(false)
      button.focus()
    }
  })
  window.matchMedia("(min-width: 1160px)").addEventListener("change", () => set(false))
}

// ─── Fit display lines to the measure with Archivo's width axis ──────────

const MIN_STRETCH = 62
const MAX_STRETCH = 125
const MAX_GROW = 1.3

function fitLines(lines: HTMLElement[], target: number): number {
  let scale = 1
  for (const line of lines) {
    let stretch = 100
    line.style.fontSize = ""
    line.style.fontStretch = "100%"
    for (let i = 0; i < 5; i++) {
      const width = line.getBoundingClientRect().width
      if (!width) break
      const next = Math.min(MAX_STRETCH, Math.max(MIN_STRETCH, (stretch * target) / width))
      if (Math.abs(next - stretch) < 0.15) break
      stretch = next
      line.style.fontStretch = `${stretch.toFixed(2)}%`
    }
    let width = line.getBoundingClientRect().width
    while (width > target && stretch > MIN_STRETCH) {
      stretch = Math.max(MIN_STRETCH, stretch - 0.4)
      line.style.fontStretch = `${stretch.toFixed(2)}%`
      width = line.getBoundingClientRect().width
    }
    if (width > target) scale = Math.min(scale, target / width)
    // A short line that is still narrow at the widest setting grows instead,
    // so the block stays justified (Swedish "Ett ansvar." for example).
    if (width > 0 && width < target * 0.995 && stretch >= MAX_STRETCH - 0.01) {
      let grow = Math.min(MAX_GROW, target / width)
      line.style.fontSize = `${grow.toFixed(4)}em`
      const grown = line.getBoundingClientRect().width
      if (grown > target) {
        grow = Math.max(1, ((grow * target) / grown) * 0.998)
        line.style.fontSize = `${grow.toFixed(4)}em`
      }
    }
  }
  return scale
}

function fit(block: HTMLElement): void {
  const lines = Array.from(block.querySelectorAll<HTMLElement>("[data-fit-line]"))
  if (lines.length === 0) return
  const style = getComputedStyle(block)
  const target = block.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 1
  block.classList.add("is-fitting")
  block.style.setProperty("--fit-scale", "1")
  const scale = fitLines(lines, target)
  if (scale < 1) {
    block.style.setProperty("--fit-scale", (scale * 0.99).toFixed(4))
    fitLines(lines, target)
  }
  block.classList.remove("is-fitting")
  block.classList.add("is-fit")
}

function initFit(): void {
  const blocks = Array.from(document.querySelectorAll<HTMLElement>("[data-fit]"))
  if (blocks.length === 0) return
  const widths = new WeakMap<Element, number>()
  let ready = false
  const observer = new ResizeObserver((entries) => {
    if (!ready) return
    for (const entry of entries) {
      const width = Math.round(entry.contentRect.width)
      if (widths.get(entry.target) === width) continue
      widths.set(entry.target, width)
      fit(entry.target as HTMLElement)
    }
  })
  const fonts = document.fonts
  Promise.all([fonts.load('800 100px "Archivo"'), fonts.load('800 100px "Archivo"', "ö"), fonts.ready])
    .catch(() => undefined)
    .then(() => {
      ready = true
      for (const block of blocks) {
        widths.set(block, Math.round(block.getBoundingClientRect().width))
        fit(block)
        observer.observe(block)
      }
    })
}

// ─── Clock (Swedish time) ────────────────────────────────────────────────

function initClock(): void {
  const clocks = Array.from(document.querySelectorAll<HTMLElement>("[data-clock]"))
  if (clocks.length === 0) return
  const zones = Array.from(document.querySelectorAll<HTMLElement>("[data-tz]"))
  const dates = Array.from(document.querySelectorAll<HTMLElement>("[data-date]"))
  const timeZone = "Europe/Stockholm"
  const time = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" })
  const zone = new Intl.DateTimeFormat("en-GB", { timeZone, timeZoneName: "short" })
  const day = new Intl.DateTimeFormat(root.lang === "sv" ? "sv-SE" : "en-GB", { timeZone, day: "numeric", month: "short" })
  const tick = () => {
    if (document.hidden) return
    const now = new Date()
    const text = time.format(now)
    for (const clock of clocks) clock.textContent = text
    let name = zone.formatToParts(now).find((part) => part.type === "timeZoneName")?.value ?? "CET"
    if (name.startsWith("GMT")) name = name.endsWith("+2") ? "CEST" : "CET"
    for (const el of zones) el.textContent = name
    const date = day.format(now)
    for (const el of dates) el.textContent = date
  }
  tick()
  window.setInterval(tick, 1000)
  document.addEventListener("visibilitychange", tick)
}

// ─── Multiplexer: agent panes that type their log lines ──────────────────

type Phase = "start" | "type" | "pause" | "hold"

interface Pane {
  el: HTMLElement
  lines: HTMLElement[]
  texts: string[]
  text: Text
  cursor: HTMLElement
  cells: HTMLElement | null
  pct: HTMLElement | null
  status: HTMLElement | null
  target: number
  line: number
  char: number
  phase: Phase
  next: number
}

function initMultiplexer(): void {
  const mux = document.querySelector<HTMLElement>("[data-mux]")
  if (!mux) return
  const paneEls = Array.from(mux.querySelectorAll<HTMLElement>("[data-pane]"))
  const windows = Array.from(mux.querySelectorAll<HTMLElement>("[data-win]"))
  const pauseButton = mux.querySelector<HTMLButtonElement>("[data-motion-toggle]")
  let active = 0
  const setActive = (index: number) => {
    active = index
    paneEls.forEach((el, i) => el.classList.toggle("is-active", i === index))
    windows.forEach((el, i) => el.classList.toggle("is-active", i === index))
  }
  if (reducedMotion()) {
    pauseButton?.setAttribute("hidden", "")
    return
  }

  const panes: Pane[] = paneEls.map((el) => {
    const lines = Array.from(el.querySelectorAll<HTMLElement>("[data-line]"))
    const cursor = document.createElement("span")
    cursor.className = "type-cursor"
    return {
      el,
      lines,
      texts: lines.map((line) => line.textContent ?? ""),
      text: document.createTextNode(""),
      cursor,
      cells: el.querySelector<HTMLElement>("[data-cells]"),
      pct: el.querySelector<HTMLElement>("[data-pct]"),
      status: el.querySelector<HTMLElement>("[data-pane-status]"),
      target: Number(el.dataset.progress ?? 1),
      line: 0,
      char: 0,
      phase: "start",
      next: 0,
    }
  })

  const setProgress = (pane: Pane, value: number) => {
    pane.cells?.style.setProperty("--on", String(Math.round(value * Number(pane.cells.style.getPropertyValue("--n") || 14))))
    if (pane.pct) pane.pct.textContent = `${Math.round(value * 100)}%`
  }
  const setStatus = (pane: Pane, final: boolean) => {
    const status = final ? pane.el.dataset.status : pane.el.dataset.typingStatus
    const label = final ? pane.el.dataset.finalLabel : pane.el.dataset.typingLabel
    if (!status || !label || !pane.status) return
    pane.el.setAttribute("data-live-status", status)
    pane.status.dataset.status = status
    pane.status.textContent = label
  }
  const reset = (pane: Pane) => {
    for (const line of pane.lines) {
      line.hidden = true
      line.textContent = ""
    }
    pane.line = 0
    pane.char = 0
    pane.phase = "start"
    setProgress(pane, 0)
    setStatus(pane, false)
  }

  const step = (pane: Pane, now: number) => {
    const last = pane.texts.length - 1
    switch (pane.phase) {
      case "start": {
        const line = pane.lines[pane.line]
        if (!line) return
        line.hidden = false
        pane.text = document.createTextNode("")
        line.replaceChildren(pane.text, pane.cursor)
        pane.char = 0
        pane.phase = "type"
        pane.next = now + 260
        return
      }
      case "type": {
        const full = pane.texts[pane.line] ?? ""
        pane.char += 1
        pane.text.data = full.slice(0, pane.char)
        if (pane.char < full.length) {
          const ch = full[pane.char - 1]
          pane.next = now + 24 + Math.random() * 46 + (ch === " " && Math.random() < 0.15 ? 220 : 0)
          return
        }
        setProgress(pane, (pane.target * (pane.line + 1)) / pane.texts.length)
        if (pane.line >= last) {
          setStatus(pane, true)
          pane.phase = "hold"
          pane.next = now + 4200 + Math.random() * 2600
        } else {
          pane.phase = "pause"
          pane.next = now + 600 + Math.random() * 900
        }
        return
      }
      case "pause":
        pane.lines[pane.line]?.querySelector(".type-cursor")?.remove()
        pane.line += 1
        pane.phase = "start"
        pane.next = now
        return
      case "hold":
        reset(pane)
        pane.next = now + 700
        return
    }
  }

  const start = performance.now()
  panes.forEach((pane, i) => {
    reset(pane)
    pane.next = start + 500 + i * 700
  })
  let nextFocus = start + 4800

  let raf = 0
  let inView = true
  let paused = false
  let stoppedAt = 0
  const frame = (now: number) => {
    for (const pane of panes) if (now >= pane.next) step(pane, now)
    if (now >= nextFocus) {
      setActive((active + 1) % paneEls.length)
      nextFocus = now + 4800
    }
    raf = requestAnimationFrame(frame)
  }
  const sync = () => {
    const run = inView && !document.hidden && !paused
    if (run && !raf) {
      const now = performance.now()
      if (stoppedAt) {
        const gap = now - stoppedAt
        for (const pane of panes) pane.next += gap
        nextFocus += gap
        stoppedAt = 0
      }
      raf = requestAnimationFrame(frame)
    } else if (!run && raf) {
      cancelAnimationFrame(raf)
      raf = 0
      stoppedAt = performance.now()
    }
  }
  new IntersectionObserver((entries) => {
    inView = entries.some((entry) => entry.isIntersecting)
    sync()
  }).observe(mux)
  document.addEventListener("visibilitychange", sync)
  pauseButton?.addEventListener("click", () => {
    paused = !paused
    pauseButton.setAttribute("aria-pressed", String(paused))
    root.classList.toggle("motion-paused", paused)
    sync()
  })
  sync()
}

// ─── Highlight the nav link for the section in view ──────────────────────

function initScrollSpy(): void {
  const links = new Map<string, HTMLElement>()
  for (const link of document.querySelectorAll<HTMLElement>("[data-nav]")) links.set(link.dataset.nav ?? "", link)
  const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"))
  if (links.size === 0 || sections.length === 0) return
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        for (const [id, link] of links) link.classList.toggle("is-current", id === entry.target.id)
      }
    },
    { rootMargin: "-45% 0px -50% 0px" },
  )
  for (const section of sections) observer.observe(section)
}
