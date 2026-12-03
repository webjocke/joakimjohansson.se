// Browser helpers shared by all variants. Each variant's client.ts imports
// what it needs; the bundler includes only the used parts.

export const reducedMotion = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches

export type Theme = "light" | "dark"

export function currentTheme(): Theme {
  const explicit = document.documentElement.getAttribute("data-theme")
  if (explicit === "light" || explicit === "dark") return explicit
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

/**
 * Wires every [data-theme-toggle] button. A click switches to the opposite of
 * the current theme, sets data-theme on <html> and remembers the choice.
 * Buttons get aria-pressed="true" while the dark theme is active.
 */
export function initThemeToggle(onChange?: (theme: Theme) => void): void {
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-theme-toggle]"))
  const sync = () => {
    const theme = currentTheme()
    for (const button of buttons) button.setAttribute("aria-pressed", String(theme === "dark"))
  }
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const next: Theme = currentTheme() === "dark" ? "light" : "dark"
      document.documentElement.setAttribute("data-theme", next)
      try {
        localStorage.setItem("jj-theme", next)
      } catch {
        // Private mode: the choice lasts for this page view only.
      }
      sync()
      onChange?.(next)
    })
  }
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    sync()
    onChange?.(currentTheme())
  })
  sync()
}

/**
 * Adds the class "is-visible" to [data-reveal] elements when they scroll into
 * view. With reduced motion, everything is visible at once.
 */
export function initReveal(selector = "[data-reveal]", rootMargin = "0px 0px -10% 0px"): void {
  const elements = Array.from(document.querySelectorAll<HTMLElement>(selector))
  if (reducedMotion() || !("IntersectionObserver" in window)) {
    for (const element of elements) element.classList.add("is-visible")
    return
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add("is-visible")
        observer.unobserve(entry.target)
      }
    },
    { rootMargin },
  )
  for (const element of elements) observer.observe(element)
}

/** Sets a "scrolled" class on <html> once the page has scrolled past `offset` pixels. */
export function initScrolledFlag(offset = 24): void {
  const update = () => document.documentElement.classList.toggle("scrolled", window.scrollY > offset)
  window.addEventListener("scroll", update, { passive: true })
  update()
}
