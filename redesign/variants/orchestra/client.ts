import { initReveal, initScrolledFlag, initThemeToggle, reducedMotion } from "../../shared/client.ts"

function initMenu(): void {
  const header = document.querySelector<HTMLElement>("[data-header]")
  const button = document.querySelector<HTMLButtonElement>("[data-menu-toggle]")
  const nav = document.getElementById("site-nav")
  if (!header || !button || !nav) return
  const set = (open: boolean) => {
    header.classList.toggle("menu-open", open)
    button.setAttribute("aria-expanded", String(open))
    button.setAttribute("aria-label", (open ? button.dataset.labelClose : button.dataset.labelOpen) ?? "")
  }
  button.addEventListener("click", () => set(button.getAttribute("aria-expanded") !== "true"))
  nav.addEventListener("click", (event) => {
    if ((event.target as Element).closest("a")) set(false)
  })
  document.addEventListener("click", (event) => {
    if (!header.contains(event.target as Node)) set(false)
  })
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.classList.contains("menu-open")) {
      set(false)
      button.focus()
    }
  })
  window.matchMedia("(min-width: 1180px)").addEventListener("change", () => set(false))
}

// ------------------------------------------------------------ hero stage
// Coordinates live in the 1000 × 800 stage; the same curve is drawn by
// render.ts for the first paint.

const center = { x: 500, y: 400 }

function control(x1: number, y1: number, x2: number, y2: number, bend: number) {
  return { x: (x1 + x2) / 2 - (y2 - y1) * bend, y: (y1 + y2) / 2 + (x2 - x1) * bend }
}
function curve(x1: number, y1: number, x2: number, y2: number, bend = 0.18): string {
  const c = control(x1, y1, x2, y2, bend)
  return `M${x1} ${y1} Q${c.x.toFixed(1)} ${c.y.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`
}
const ease = (u: number) => 0.5 - Math.cos(Math.PI * u) / 2
const rand = (min: number, max: number) => min + Math.random() * (max - min)

interface Typer {
  list: HTMLElement
  card: HTMLElement
  lines: string[]
  progress: number
  phase: "wait" | "type" | "gap" | "hold" | "fade"
  line: number
  char: number
  next: number
  text: HTMLElement | null
}

interface Drifter {
  el: HTMLElement
  x: number
  y: number
  ax: number
  ay: number
  speed: number
  phase: number
  dx: number
  dy: number
}

function anchorOf(el: HTMLElement): { x: number; y: number } {
  return {
    x: parseFloat(el.style.getPropertyValue("--x")) * 10,
    y: parseFloat(el.style.getPropertyValue("--y")) * 8,
  }
}

function initStage(): void {
  const stage = document.querySelector<HTMLElement>("[data-stage]")
  const diagram = stage?.querySelector<HTMLElement>("[data-stage-diagram]")
  if (!stage || !diagram || reducedMotion()) return

  const list = stage.querySelector<HTMLElement>(".threads")
  const cards = Array.from(stage.querySelectorAll<HTMLElement>(".tcard"))
  const media = diagram.querySelector<HTMLElement>(".stage-media")
  const tokenLayer = diagram.querySelector<HTMLElement>("[data-tokens]")
  const flows = Array.from(diagram.querySelectorAll<SVGPathElement>("[data-flow]"))
  const flowBases = Array.from(diagram.querySelectorAll<SVGPathElement>("[data-flow-base]"))
  const procLines = Array.from(diagram.querySelectorAll<SVGPathElement>("[data-proc-line]"))
  const procs = Array.from(diagram.querySelectorAll<HTMLElement>("[data-proc]"))

  const makeNode = (el: HTMLElement, ax: number, ay: number): Drifter => {
    const a = anchorOf(el)
    return { el, x: a.x, y: a.y, ax, ay, speed: rand(0.22, 0.34), phase: rand(0, Math.PI * 2), dx: 0, dy: 0 }
  }
  const pucks = Array.from(diagram.querySelectorAll<HTMLElement>("[data-puck]")).map((el) => makeNode(el, 15, 11))
  const procNodes = procs.map((el) => makeNode(el, 20, 7))

  // Typing log lines in each card.
  const typers: Typer[] = cards.map((card, i) => {
    const ul = card.querySelector<HTMLElement>(".tcard-lines")!
    const lines = Array.from(ul.querySelectorAll("li")).map((li) => li.textContent ?? "")
    // Cards start fully written, then fade and retype in staggered loops.
    return {
      list: ul,
      card,
      lines,
      progress: parseFloat(card.style.getPropertyValue("--p")) || 0,
      phase: "hold",
      line: lines.length,
      char: 0,
      next: 1600 + i * 1900,
      text: null,
    }
  })
  stage.classList.add("is-live")

  const newLine = (ty: Typer) => {
    const li = document.createElement("li")
    const text = document.createElement("span")
    const caret = document.createElement("span")
    caret.className = "caret"
    li.append(text, caret)
    ty.list.append(li)
    ty.text = text
  }
  const setShown = (ty: Typer) => {
    const total = ty.lines.length || 1
    const len = ty.lines[ty.line]?.length || 1
    const done = ty.phase === "hold" ? total : ty.line + (ty.phase === "type" ? ty.char / len : 0)
    ty.card.style.setProperty("--shown", String((ty.progress * done) / total))
  }
  const stepTyper = (ty: Typer, clock: number) => {
    let guard = 0
    while (clock >= ty.next && guard++ < 6) {
      switch (ty.phase) {
        case "wait":
          ty.list.replaceChildren()
          ty.list.classList.remove("is-fading")
          ty.line = 0
          ty.char = 0
          ty.phase = "type"
          newLine(ty)
          ty.next = clock + 240
          break
        case "type": {
          const line = ty.lines[ty.line] ?? ""
          ty.char += 1
          if (ty.text) ty.text.textContent = line.slice(0, ty.char)
          if (ty.char >= line.length) {
            ty.text?.parentElement?.classList.add("is-done")
            ty.line += 1
            if (ty.line >= ty.lines.length) {
              ty.phase = "hold"
              ty.next = clock + rand(3200, 4600)
            } else {
              ty.phase = "gap"
              ty.next = clock + rand(420, 900)
            }
          } else {
            ty.next = clock + rand(24, 70)
          }
          setShown(ty)
          break
        }
        case "gap":
          ty.phase = "type"
          ty.char = 0
          newLine(ty)
          ty.next = clock + 140
          break
        case "hold":
          ty.list.classList.add("is-fading")
          ty.phase = "fade"
          ty.next = clock + 520
          break
        case "fade":
          ty.phase = "wait"
          ty.card.style.setProperty("--shown", "0")
          ty.next = clock + 260
          break
      }
    }
  }

  // Task tokens: out to an agent, back with a check, then review → tests → deploy.
  type TokenState = { el: HTMLElement; back: boolean; start: number; dur: number } | null
  const tokenStates: TokenState[] = pucks.map(() => null)
  const agentState = pucks.map((_, i) => ({ mode: "idle" as "idle" | "out" | "work" | "back", at: 1400 + i * 1500 }))
  const spawn = (i: number, back: boolean, clock: number): TokenState => {
    const el = document.createElement("span")
    el.className = back ? "token is-back" : "token"
    el.dataset.agent = pucks[i]!.el.dataset.agent ?? ""
    if (back)
      el.innerHTML =
        '<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5 8.4 13.8 15 6.8"/></svg>'
    tokenLayer?.append(el)
    return { el, back, start: clock, dur: back ? 1900 : 1700 }
  }
  const pingProcesses = () => {
    media?.classList.remove("is-pulse")
    void media?.offsetWidth
    media?.classList.add("is-pulse")
    procs.forEach((p, i) => {
      window.setTimeout(() => p.classList.add("is-ping"), 350 + i * 650)
      window.setTimeout(() => p.classList.remove("is-ping"), 1350 + i * 650)
    })
  }

  let scaleX = 1
  let scaleY = 1
  let overlay = true
  const measure = () => {
    const r = diagram.getBoundingClientRect()
    scaleX = r.width / 1000
    scaleY = r.height / 800
    overlay = list ? getComputedStyle(list).position === "absolute" : false
    if (!overlay) for (const card of cards) card.style.translate = ""
  }
  new ResizeObserver(measure).observe(diagram)
  measure()

  let clock = 0
  let last = 0
  let raf = 0
  let visible = false

  const frame = (now: number) => {
    raf = 0
    const dt = last ? Math.min(now - last, 50) : 16
    last = now
    clock += dt
    const s = clock / 1000

    for (const node of [...pucks, ...procNodes]) {
      node.dx = Math.cos(s * node.speed + node.phase) * node.ax
      node.dy = Math.sin(s * node.speed * 0.83 + node.phase) * node.ay
      node.el.style.translate = `${(node.dx * scaleX).toFixed(2)}px ${(node.dy * scaleY).toFixed(2)}px`
    }
    pucks.forEach((p, i) => {
      const d = curve(center.x, center.y, p.x + p.dx, p.y + p.dy)
      flows[i]?.setAttribute("d", d)
      flowBases[i]?.setAttribute("d", d)
      if (overlay && cards[i]) cards[i]!.style.translate = p.el.style.translate
    })
    procNodes.forEach((p, i) => procLines[i]?.setAttribute("d", curve(center.x, center.y, p.x + p.dx, p.y + p.dy, 0.06)))

    for (const ty of typers) stepTyper(ty, clock)

    pucks.forEach((p, i) => {
      const st = agentState[i]!
      if (st.mode === "idle" && clock >= st.at) {
        tokenStates[i] = spawn(i, false, clock)
        st.mode = "out"
      } else if (st.mode === "work" && clock >= st.at) {
        p.el.classList.remove("is-working")
        tokenStates[i] = spawn(i, true, clock)
        st.mode = "back"
      }
      const token = tokenStates[i]
      if (!token) return
      const u = Math.min((clock - token.start) / token.dur, 1)
      const k = ease(token.back ? 1 - u : u)
      const px = p.x + p.dx
      const py = p.y + p.dy
      const c = control(center.x, center.y, px, py, 0.18)
      const x = (1 - k) ** 2 * center.x + 2 * (1 - k) * k * c.x + k ** 2 * px
      const y = (1 - k) ** 2 * center.y + 2 * (1 - k) * k * c.y + k ** 2 * py
      token.el.style.transform = `translate(${(x * scaleX).toFixed(1)}px, ${(y * scaleY).toFixed(1)}px)`
      token.el.style.opacity = String(Math.min(1, Math.min(u, 1 - u) * 8 + 0.15))
      if (u < 1) return
      token.el.remove()
      tokenStates[i] = null
      if (token.back) {
        pingProcesses()
        st.mode = "idle"
        st.at = clock + rand(2600, 5200)
      } else {
        p.el.classList.add("is-working")
        st.mode = "work"
        st.at = clock + rand(1600, 3000)
      }
    })

    schedule()
  }
  const schedule = () => {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame)
  }
  const pause = () => {
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    last = 0
  }

  new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting)
    if (visible) schedule()
    else pause()
  }).observe(stage)
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause()
    else schedule()
  })
}

// ------------------------------------------------------- workflow score

function initScore(): void {
  const panel = document.querySelector<HTMLElement>("[data-score-panel]")
  const steps = Array.from(document.querySelectorAll<HTMLElement>(".step"))
  if (!panel || steps.length === 0) return
  const num = panel.querySelector<HTMLElement>("[data-score-num]")
  const stepNo = panel.querySelector<HTMLElement>("[data-score-step]")
  const title = panel.querySelector<HTMLElement>("[data-score-title]")
  const who = panel.querySelector<HTMLElement>("[data-score-who]")
  const caption = panel.querySelector<HTMLElement>(".score-caption")
  const dots = Array.from(panel.querySelectorAll<HTMLElement>(".score-dots li"))
  let active = 0

  const setActive = (i: number) => {
    const step = steps[i]
    if (i === active || !step) return
    active = i
    const w = step.dataset.who ?? "me"
    panel.dataset.who = w
    if (num) num.textContent = String(i + 1).padStart(2, "0")
    if (stepNo) stepNo.textContent = String(i + 1)
    if (title) title.textContent = step.dataset.title ?? ""
    if (who) {
      who.textContent = step.dataset.whoLabel ?? ""
      who.dataset.who = w
    }
    steps.forEach((s, j) => s.classList.toggle("is-active", j === i))
    dots.forEach((d, j) => d.classList.toggle("is-active", j === i))
    caption?.classList.remove("is-swap")
    void caption?.offsetWidth
    caption?.classList.add("is-swap")
  }

  // The active step is the last one whose top has passed the middle of the
  // viewport. Checked on scroll, so jumps from nav links land correctly too.
  let frame = 0
  const update = () => {
    frame = 0
    const mid = window.innerHeight * 0.55
    let index = 0
    steps.forEach((step, i) => {
      if (step.getBoundingClientRect().top < mid) index = i
    })
    setActive(index)
  }
  window.addEventListener("scroll", () => (frame ||= requestAnimationFrame(update)), { passive: true })
  window.addEventListener("resize", () => (frame ||= requestAnimationFrame(update)))
  update()
}

// Start last, after the module-level helpers above are initialised.
// Reveal styles only apply once this script runs, so nothing stays hidden if
// it fails to load.
document.documentElement.classList.add("reveal-ready")
initThemeToggle()
initScrolledFlag(24)
initMenu()
initReveal()
initStage()
initScore()
