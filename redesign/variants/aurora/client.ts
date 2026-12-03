// Aurora client: theme, reveal and header flags from the shared helpers, plus
// the night sky (aurora, stars, snow), the typing agent threads, the
// workflow steps, the mobile menu and a few small pointer effects.

import { initReveal, initScrolledFlag, initThemeToggle, reducedMotion } from "../../shared/client.ts"

const root = document.documentElement
const still = reducedMotion()


// ---------------------------------------------------------------- menu

function initMenu(): void {
  const button = document.querySelector<HTMLButtonElement>("[data-menu-button]")
  const menu = document.getElementById("site-menu")
  if (!button || !menu) return
  const setOpen = (open: boolean, restoreFocus = false) => {
    button.setAttribute("aria-expanded", String(open))
    button.setAttribute("aria-label", (open ? button.dataset.closeLabel : button.dataset.openLabel) ?? "")
    menu.hidden = !open
    root.classList.toggle("menu-open", open)
    if (open) menu.querySelector<HTMLElement>("a")?.focus()
    else if (restoreFocus) button.focus()
  }
  button.addEventListener("click", () => setOpen(menu.hidden))
  menu.addEventListener("click", (event) => {
    if ((event.target as HTMLElement).closest("a")) setOpen(false)
  })
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) setOpen(false, true)
  })
  window.matchMedia("(min-width: 1180px)").addEventListener("change", (event) => {
    if (event.matches) setOpen(false)
  })
}

// ---------------------------------------------------------------- workflow steps

function initFlow(): void {
  const flow = document.querySelector<HTMLElement>("[data-flow]")
  if (!flow) return
  const buttons = Array.from(flow.querySelectorAll<HTMLButtonElement>("[data-flow-btn]"))
  const desktop = window.matchMedia("(min-width: 1100px)")
  const panelOf = (button: HTMLButtonElement) => document.getElementById(button.getAttribute("aria-controls") ?? "")

  const show = (target: HTMLButtonElement | null) => {
    buttons.forEach((button, index) => {
      const open = button === target
      button.setAttribute("aria-expanded", String(open))
      const panel = panelOf(button)
      if (panel) panel.hidden = !open
      if (open) flow.style.setProperty("--active", String(index + 1))
    })
  }
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const isOpen = button.getAttribute("aria-expanded") === "true"
      // On desktop one step is always shown; on mobile a step can be closed.
      if (isOpen) {
        if (!desktop.matches) show(null)
      } else show(button)
    })
  }
  desktop.addEventListener("change", (event) => {
    if (event.matches && !buttons.some((b) => b.getAttribute("aria-expanded") === "true")) show(buttons[0] ?? null)
  })
}

// ---------------------------------------------------------------- nav highlight

function initScrollSpy(): void {
  const links = new Map<string, HTMLElement>()
  for (const link of document.querySelectorAll<HTMLElement>(".nav__link[data-nav]")) {
    links.set(link.dataset.nav ?? "", link)
  }
  if (links.size === 0 || !("IntersectionObserver" in window)) return
  const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"))
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        for (const [id, link] of links) link.classList.toggle("is-active", id === entry.target.id)
      }
    },
    { rootMargin: "-45% 0px -50% 0px" },
  )
  for (const section of sections) observer.observe(section)
}

// ---------------------------------------------------------------- pointer glow on project cards

function initCardGlow(): void {
  if (!window.matchMedia("(pointer: fine)").matches) return
  for (const item of document.querySelectorAll<HTMLElement>("[data-glow]")) {
    const card = item.firstElementChild as HTMLElement | null
    if (!card) continue
    item.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect()
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`)
      card.style.setProperty("--my", `${event.clientY - rect.top}px`)
    })
  }
}

// ---------------------------------------------------------------- hero parallax

function initParallax(): void {
  const hero = document.querySelector<HTMLElement>(".hero:not(.hero--page)")
  if (!hero || still) return
  const wide = window.matchMedia("(min-width: 1280px) and (pointer: fine)")
  let x = 0
  let y = 0
  let queued = false
  const apply = () => {
    queued = false
    hero.style.setProperty("--px", x.toFixed(3))
    hero.style.setProperty("--py", y.toFixed(3))
  }
  hero.addEventListener("pointermove", (event) => {
    if (!wide.matches) return
    x = (event.clientX / window.innerWidth - 0.5) * 2
    y = (event.clientY / window.innerHeight - 0.5) * 2
    if (!queued) {
      queued = true
      requestAnimationFrame(apply)
    }
  })
  hero.addEventListener("pointerleave", () => {
    x = 0
    y = 0
    requestAnimationFrame(apply)
  })
}

// ---------------------------------------------------------------- visibility gate

/** Tracks whether an element is on screen and the tab is visible. */
function watch(element: Element, onChange: (active: boolean) => void): () => boolean {
  let onScreen = true
  const active = () => onScreen && !document.hidden
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? true
      onChange(active())
    }).observe(element)
  }
  document.addEventListener("visibilitychange", () => onChange(active()))
  return active
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

// ---------------------------------------------------------------- typing agent threads

function initThreads(): void {
  const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-thread]"))
  const hero = document.querySelector(".hero")
  if (cards.length === 0 || !hero || still) return
  const active = watch(hero, () => {})
  const ready = async () => {
    while (!active()) await sleep(400)
  }

  cards.forEach((card, index) => void run(card, 1400 + index * 1100))

  async function run(card: HTMLElement, delay: number) {
    const lines = Array.from(card.querySelectorAll<HTMLElement>("[data-line]"))
    const texts = lines.map((line) => Array.from(line.dataset.line ?? ""))
    const bar = card.querySelector<HTMLElement>("[data-bar]")
    const label = card.querySelector<HTMLElement>("[data-pct]")
    const target = Number(card.dataset.progress ?? "1")
    const setProgress = (value: number) => {
      bar?.style.setProperty("--p", value.toFixed(3))
      if (label) label.textContent = `${Math.round(value * 100)}%`
    }
    const reset = () => {
      for (const line of lines) {
        line.textContent = ""
        line.classList.remove("is-typing", "is-done", "is-idle")
      }
      setProgress(target * 0.08)
    }

    reset()
    await sleep(delay)
    for (;;) {
      for (const [i, line] of lines.entries()) {
        const chars = texts[i] ?? []
        line.classList.add("is-typing")
        for (let c = 1; c <= chars.length; c++) {
          await ready()
          line.textContent = chars.slice(0, c).join("")
          await sleep(26 + Math.random() * 48)
        }
        line.classList.remove("is-typing")
        line.classList.add("is-done")
        setProgress(target * ((i + 1) / lines.length))
        await sleep(650 + Math.random() * 600)
      }
      lines.at(-1)?.classList.add("is-idle")
      await sleep(4200 + Math.random() * 1800)
      await ready()
      reset()
      await sleep(500)
    }
  }
}

// ---------------------------------------------------------------- night sky

interface Ribbon {
  base: number
  tilt: number
  amp: number
  len: number
  alpha: number
  freq: [number, number, number]
  speed: [number, number, number]
  seed: number
  sprite: HTMLCanvasElement
}
interface Star {
  x: number
  y: number
  size: number
  alpha: number
  twinkle: number
  phase: number
}
interface Flake {
  x: number
  y: number
  r: number
  vy: number
  sway: number
  phase: number
  alpha: number
}

const TAU = Math.PI * 2
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** A tall, thin vertical gradient: one ray of an aurora curtain. */
function raySprite(stops: [number, string][]): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = 4
  canvas.height = 256
  const ctx = canvas.getContext("2d")
  if (ctx) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 256)
    for (const [offset, color] of stops) gradient.addColorStop(offset, color)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 4, 256)
  }
  return canvas
}

function initSky(host: HTMLElement): void {
  const aurora = host.querySelector<HTMLCanvasElement>("[data-aurora]")
  const stars = host.querySelector<HTMLCanvasElement>("[data-stars]")
  // A real video replaces the drawn sky.
  if (!aurora || !stars || host.querySelector("video")) return
  const actx = aurora.getContext("2d")
  const sctx = stars.getContext("2d")
  if (!actx || !sctx) return

  const green = raySprite([
    [0, "rgba(124,200,255,0)"],
    [0.38, "rgba(110,185,255,0.08)"],
    [0.7, "rgba(70,215,200,0.34)"],
    [0.9, "rgba(75,227,168,0.9)"],
    [0.955, "rgba(205,255,232,1)"],
    [1, "rgba(75,227,168,0)"],
  ])
  const ice = raySprite([
    [0, "rgba(124,200,255,0)"],
    [0.5, "rgba(124,200,255,0.12)"],
    [0.86, "rgba(110,215,235,0.55)"],
    [0.95, "rgba(195,240,255,0.8)"],
    [1, "rgba(124,200,255,0)"],
  ])
  const ribbons: Ribbon[] = [
    { base: 0.4, tilt: -0.2, amp: 0.06, len: 0.42, alpha: 0.5, freq: [0.8, 2.2, 3.4], speed: [0.05, -0.035, 0.09], seed: 1.3, sprite: green },
    { base: 0.27, tilt: -0.14, amp: 0.05, len: 0.3, alpha: 0.3, freq: [1.3, 3.1, 4.6], speed: [-0.04, 0.03, -0.07], seed: 4.1, sprite: ice },
    { base: 0.52, tilt: -0.1, amp: 0.035, len: 0.24, alpha: 0.22, freq: [0.6, 1.7, 2.8], speed: [0.03, 0.045, 0.06], seed: 7.7, sprite: green },
  ]

  let width = 0
  let height = 0
  let aw = 0
  let ah = 0
  let starList: Star[] = []
  let flakes: Flake[] = []
  let time = 12
  let lastAurora = -1
  let raf = 0
  let last = 0
  let drawn = false

  function resize() {
    width = Math.max(1, host.clientWidth)
    height = Math.max(1, host.clientHeight)
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    // The aurora is soft, so a quarter-resolution canvas scaled up by CSS is enough.
    aw = Math.max(1, Math.round(aurora!.clientWidth / 4))
    ah = Math.max(1, Math.round(aurora!.clientHeight / 4))
    aurora!.width = aw
    aurora!.height = ah
    stars!.width = Math.round(width * dpr)
    stars!.height = Math.round(height * dpr)
    sctx!.setTransform(dpr, 0, 0, dpr, 0, 0)

    const count = Math.round(Math.min(420, Math.max(70, (width * height) / 5200)))
    starList = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: height * 0.82 * Math.pow(Math.random(), 1.35),
      size: Math.random() < 0.08 ? 1.6 + Math.random() * 0.8 : 0.6 + Math.random() * 0.9,
      alpha: 0.25 + Math.random() * 0.65,
      twinkle: 0.6 + Math.random() * 2.2,
      phase: Math.random() * TAU,
    }))
    const flakeCount = still ? 0 : Math.round(Math.min(140, Math.max(26, width / 15)))
    flakes = Array.from({ length: flakeCount }, () => {
      const depth = Math.random()
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.6 + depth * 1.8,
        vy: 10 + depth * 30,
        sway: 6 + depth * 14,
        phase: Math.random() * TAU,
        alpha: 0.2 + depth * 0.5,
      }
    })
    drawAurora(time)
    drawSky(time, 0)
  }

  function drawAurora(t: number) {
    actx!.globalCompositeOperation = "source-over"
    actx!.clearRect(0, 0, aw, ah)
    actx!.globalCompositeOperation = "lighter"
    for (const rb of ribbons) {
      const [f0, f1, f2] = rb.freq
      const [s0, s1, s2] = rb.speed
      for (let x = -2; x < aw + 2; x++) {
        const u = x / aw
        // Brighter on the right, behind the threads, and calmer behind the text.
        const envelope = smooth(-0.1, 0.35, u) * (1 - smooth(0.92, 1.15, u)) * (0.45 + 0.55 * u)
        const wave =
          Math.sin(u * f0 * TAU + t * s0 + rb.seed) * rb.amp +
          Math.sin(u * f1 * TAU - t * s1 + rb.seed * 2) * rb.amp * 0.45
        const y = (rb.base + rb.tilt * (u - 0.5) + wave) * ah
        const fold = 0.5 + 0.5 * Math.sin(u * f2 * TAU + t * s2 + rb.seed)
        const rays = 0.55 + 0.45 * Math.sin(u * 150 + t * 0.7 + rb.seed * 5) * Math.sin(u * 63 - t * 0.45)
        const alpha = rb.alpha * fold * fold * rays * envelope
        if (alpha < 0.01) continue
        const h = rb.len * ah * (0.65 + 0.35 * Math.sin(u * f1 * 3.1 * TAU + t * 0.18 + rb.seed))
        actx!.globalAlpha = Math.min(1, alpha)
        actx!.drawImage(rb.sprite, x, y - h * 0.955, 1.6, h)
      }
    }
    actx!.globalAlpha = 1
  }

  function drawSky(t: number, dt: number) {
    sctx!.clearRect(0, 0, width, height)
    sctx!.fillStyle = "#eef2f7"
    for (const s of starList) {
      sctx!.globalAlpha = s.alpha * (still ? 1 : 0.6 + 0.4 * Math.sin(t * s.twinkle + s.phase))
      sctx!.fillRect(s.x, s.y, s.size, s.size)
    }
    for (const f of flakes) {
      f.y += f.vy * dt
      f.x += Math.sin(t * 0.7 + f.phase) * f.sway * dt + 4 * dt
      if (f.y > height + 4) {
        f.y = -4
        f.x = Math.random() * width
      }
      if (f.x > width + 4) f.x = -4
      sctx!.globalAlpha = f.alpha
      sctx!.beginPath()
      sctx!.arc(f.x, f.y, f.r, 0, TAU)
      sctx!.fill()
    }
    sctx!.globalAlpha = 1
    if (!drawn) {
      drawn = true
      aurora!.classList.add("is-ready")
      stars!.classList.add("is-ready")
    }
  }

  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    time += dt
    // The aurora drifts slowly, so 30 fps is plenty; snow runs every frame.
    if (time - lastAurora >= 1 / 30) {
      drawAurora(time)
      lastAurora = time
    }
    drawSky(time, dt)
    raf = requestAnimationFrame(frame)
  }

  const toggle = (run: boolean) => {
    if (run && !still && !raf) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    } else if (!run && raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }

  resize()
  let resizeQueued = false
  new ResizeObserver(() => {
    if (resizeQueued) return
    resizeQueued = true
    requestAnimationFrame(() => {
      resizeQueued = false
      if (Math.abs(host.clientWidth - width) > 1 || Math.abs(host.clientHeight - height) > 1) resize()
    })
  }).observe(host)
  const active = watch(host, toggle)
  toggle(active())
}

// ---------------------------------------------------------------- boot
// Runs last, so every module-level constant above is initialised.

root.classList.add("reveal-ready")
initThemeToggle()
initScrolledFlag(24)
initReveal()
initMenu()
initFlow()
initScrollSpy()
initCardGlow()
for (const host of document.querySelectorAll<HTMLElement>("[data-sky]")) initSky(host)
initThreads()
initParallax()
