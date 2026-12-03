import { initReveal, reducedMotion } from "../../shared/client.ts"

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches

/**
 * Runs the hero. I answer the finished threads one at a time, each one goes
 * back to work, and two others finish before the next round. The threads and
 * the video stop while the hero is off screen or the tab is hidden. With
 * reduced motion the video stays on its poster and the threads stay as rendered.
 */
function initHero(): void {
  const hero = document.querySelector<HTMLElement>("[data-hero]")
  const video = hero?.querySelector("video")
  if (!hero || !video) return
  if (reducedMotion()) {
    // A browser that ignores `media` on <source> has started the video anyway.
    video.pause()
    return
  }

  let onScreen = true
  const running = () => onScreen && !document.hidden
  const syncVideo = () => {
    if (running()) void video.play().catch(() => {})
    else video.pause()
  }
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    syncVideo()
  }).observe(hero)
  document.addEventListener("visibilitychange", syncVideo)

  // The threads lean a little towards the pointer, the nearest ones the most.
  if (finePointer()) {
    let targetX = 0
    let targetY = 0
    let x = 0
    let y = 0
    let frame = 0
    const step = () => {
      x += (targetX - x) * 0.07
      y += (targetY - y) * 0.07
      hero.style.setProperty("--mx", x.toFixed(3))
      hero.style.setProperty("--my", y.toFixed(3))
      frame = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.002 ? requestAnimationFrame(step) : 0
    }
    const aim = (nextX: number, nextY: number) => {
      targetX = nextX
      targetY = nextY
      frame ||= requestAnimationFrame(step)
    }
    hero.addEventListener("pointermove", (event) => {
      const box = hero.getBoundingClientRect()
      aim(((event.clientX - box.left) / box.width) * 2 - 1, ((event.clientY - box.top) / box.height) * 2 - 1)
    })
    hero.addEventListener("pointerleave", () => aim(0, 0))
  }

  const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
  /** Waits, and then for as long as the hero is paused. */
  const pause = async (ms: number) => {
    await wait(ms)
    while (!running()) await wait(500)
  }
  const isDone = (thread: HTMLElement) => thread.classList.contains("is-done")
  // CSS hides some of the threads on narrow screens.
  const shown = () =>
    Array.from(hero.querySelectorAll<HTMLElement>("[data-thread]")).filter((thread) => thread.offsetParent !== null)

  void (async () => {
    for (;;) {
      await pause(1800)
      const done = shown().filter(isDone)
      for (const thread of done) {
        const prompt = thread.querySelector<HTMLElement>(".thread__prompt span")
        const answer = thread.dataset.next
        if (!prompt || !answer) continue
        thread.classList.add("is-active")
        await pause(550)
        for (let length = 1; length <= answer.length; length++) {
          prompt.textContent = answer.slice(0, length)
          await wait(45)
        }
        await pause(600)
        thread.classList.remove("is-done")
        await pause(600)
        thread.classList.remove("is-active")
        await wait(400)
        prompt.textContent = ""
        await pause(900)
      }
      // Two that I did not just answer finish, so the next round has work again.
      const finishing = shown()
        .filter((thread) => !isDone(thread) && !done.includes(thread))
        .sort(() => Math.random() - 0.5)
        .slice(0, 2)
      for (const thread of finishing) {
        await pause(1700)
        thread.classList.add("is-done", "is-finishing")
        setTimeout(() => thread.classList.remove("is-finishing"), 700)
      }
    }
  })()
}

/**
 * Scroll-linked motion. Every [data-scroll] element gets --p: 0 when its top
 * enters at the bottom of the screen, 1 when its bottom leaves at the top. The
 * hero gets --hp, how far it has scrolled away. The header turns solid once the
 * hero has passed under it. With reduced motion only the header changes.
 */
function initScroll(): void {
  const header = document.querySelector<HTMLElement>(".site-header")
  const hero = document.querySelector<HTMLElement>("[data-hero]")
  const items = Array.from(document.querySelectorAll<HTMLElement>("[data-scroll]"))
  const motion = !reducedMotion()
  let queued = false
  let first = true
  let heroProgress = ""

  const update = () => {
    queued = false
    const viewport = window.innerHeight
    const y = window.scrollY
    if (hero) {
      const height = hero.offsetHeight
      const hp = clamp01(y / height).toFixed(4)
      if (motion && hp !== heroProgress) hero.style.setProperty("--hp", (heroProgress = hp))
      header?.classList.toggle("is-solid", y > height - header.offsetHeight - 8)
    }
    if (motion) {
      for (const element of items) {
        const box = element.getBoundingClientRect()
        // Far-off elements are skipped, apart from the first pass that gives everything a start value.
        if (!first && (box.bottom < -200 || box.top > viewport + 200)) continue
        element.style.setProperty("--p", clamp01((viewport - box.top) / (viewport + box.height)).toFixed(4))
      }
    }
    first = false
  }
  const queue = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(update)
  }
  window.addEventListener("scroll", queue, { passive: true })
  window.addEventListener("resize", queue)
  update()
}

/** Project cards tilt towards the pointer. */
function initTilt(): void {
  if (reducedMotion() || !finePointer()) return
  for (const card of document.querySelectorAll<HTMLElement>("[data-tilt]")) {
    card.addEventListener("pointermove", (event) => {
      const box = card.getBoundingClientRect()
      const x = (event.clientX - box.left) / box.width - 0.5
      const y = (event.clientY - box.top) / box.height - 0.5
      card.classList.add("is-tilting")
      card.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`)
      card.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`)
    })
    card.addEventListener("pointerleave", () => {
      card.classList.remove("is-tilting")
      card.style.removeProperty("--rx")
      card.style.removeProperty("--ry")
    })
  }
}

/** Numbers in [data-count] count up from zero the first time they scroll into view. */
function initCount(): void {
  if (reducedMotion() || !("IntersectionObserver" in window)) return
  const format = (decimals: number) =>
    new Intl.NumberFormat(document.documentElement.lang, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer.unobserve(entry.target)
        const element = entry.target as HTMLElement
        const original = element.dataset.text ?? ""
        const rest = element.dataset.rest ?? ""
        const to = Number(element.dataset.count)
        const number = format(Number(element.dataset.decimals ?? 0))
        const start = performance.now()
        const frame = (now: number) => {
          const t = Math.min(1, (now - start) / 1400)
          element.textContent = number.format(to * (1 - (1 - t) ** 3)) + rest
          if (t < 1) requestAnimationFrame(frame)
          else element.textContent = original
        }
        requestAnimationFrame(frame)
      }
    },
    { rootMargin: "0px 0px -15% 0px" },
  )
  for (const element of document.querySelectorAll<HTMLElement>("[data-count]")) {
    const original = element.textContent ?? ""
    const lead = original.match(/^\d[\d.,\s]*\d|^\d/)?.[0] ?? ""
    element.dataset.text = original
    element.dataset.rest = original.slice(lead.length)
    // Keeps its final width while the digits change.
    element.style.minWidth = `${element.offsetWidth}px`
    element.textContent = format(Number(element.dataset.decimals ?? 0)).format(0) + element.dataset.rest
    observer.observe(element)
  }
}

/** Mouse drag scrolling for the project rail on narrow screens. Touch devices scroll natively. */
function initRail(): void {
  const rail = document.querySelector<HTMLElement>("[data-rail]")
  if (!rail) return
  let startX = 0
  let startScroll = 0
  let dragging = false
  let moved = false

  rail.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0 || rail.scrollWidth <= rail.clientWidth) return
    dragging = true
    moved = false
    startX = event.clientX
    startScroll = rail.scrollLeft
  })
  window.addEventListener("pointermove", (event) => {
    if (!dragging) return
    const dx = event.clientX - startX
    if (!moved && Math.abs(dx) > 5) {
      moved = true
      rail.classList.add("is-dragging")
    }
    if (moved) rail.scrollLeft = startScroll - dx
  })
  window.addEventListener("pointerup", () => {
    dragging = false
    rail.classList.remove("is-dragging")
  })
  // A drag must not count as a click on a project link.
  rail.addEventListener(
    "click",
    (event) => {
      if (!moved) return
      event.preventDefault()
      event.stopPropagation()
      moved = false
    },
    true,
  )
}

initHero()
initScroll()
initTilt()
initCount()
initRail()
initReveal()
