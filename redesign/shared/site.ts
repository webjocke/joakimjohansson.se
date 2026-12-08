// Shared page shell for every variant: routes, <head> (SEO, hreflang,
// structured data), and the inline boot script that picks the language and
// theme before the page paints. Variants only render the <body>.

import { content, person, type Content, type Lang } from "../content.ts"

export type PageId = "home" | "uses"
export const langs: Lang[] = ["en", "sv"]
export const pages: PageId[] = ["home", "uses"]

/** Root-relative path of a page. English lives at the root, Swedish under /sv/. */
export function pagePath(page: PageId, lang: Lang): string {
  const base = lang === "sv" ? "/sv/" : "/"
  return page === "home" ? base : `${base}uses/`
}

export interface RenderContext {
  page: PageId
  lang: Lang
  otherLang: Lang
  t: Content
  /** Paths of this page and the start page in the current language. */
  paths: {
    home: string
    uses: string
    /** Link to this page in the other language; it also stores the choice. */
    switchLanguage: string
  }
  /** mailto: link with a subject in the current language. */
  mailto: string
}

export interface VariantPage {
  body: string
  bodyClass?: string
  /** Extra tags for <head>, such as preloads. */
  head?: string
}

export interface Variant {
  /** Colours for the browser UI (theme-color). */
  themeColor: { light: string; dark: string }
  /** The pages this variant has. Defaults to all of them. */
  pages?: PageId[]
  render(ctx: RenderContext): VariantPage
}

export function createContext(page: PageId, lang: Lang): RenderContext {
  const t = content[lang]
  const otherLang: Lang = lang === "en" ? "sv" : "en"
  return {
    page,
    lang,
    otherLang,
    t,
    paths: {
      home: pagePath("home", lang),
      uses: pagePath("uses", lang),
      switchLanguage: `${pagePath(page, otherLang)}?lang=${otherLang}`,
    },
    mailto: `mailto:${person.email}?subject=${encodeURIComponent(t.contact.emailSubject)}`,
  }
}

/** Escape text for HTML element content and attribute values. */
export function esc(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

/**
 * Runs inline in <head> before CSS. It:
 * 1. stores ?lang=xx from the language switch and removes it from the URL,
 * 2. on a first visit, picks Swedish for Swedish browser languages or the
 *    Europe/Stockholm time zone, otherwise English, and remembers it,
 * 3. redirects to the stored language's version of the page,
 * 4. applies a stored light/dark theme choice.
 * Crawlers are never redirected, so both language versions stay indexable.
 */
const bootScript = `(function(){var d=document.documentElement,cur=d.lang,want=null,s=null;
try{s=window.localStorage}catch(e){}
function get(k){try{return s&&s.getItem(k)}catch(e){return null}}
function set(k,v){try{s&&s.setItem(k,v)}catch(e){}}
try{var u=new URL(location.href),q=u.searchParams.get("lang");if(q==="en"||q==="sv"){set("jj-lang",q);want=q;u.searchParams.delete("lang");history.replaceState(null,"",u.pathname+u.search+u.hash)}}catch(e){}
if(!want)want=get("jj-lang");
if(!want){if(/bot|crawl|spider|slurp|lighthouse|facebookexternalhit|embedly|preview/i.test(navigator.userAgent)){want=cur}else{var l=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||""]).join(",").toLowerCase(),z="";try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}want=/(^|,)sv(-|,|$)/.test(l)||z==="Europe/Stockholm"?"sv":"en";set("jj-lang",want)}}
if(want!==cur){var a=d.getAttribute("data-alt-"+want);if(a){location.replace(a+location.hash);return}}
var t=get("jj-theme");if(t==="light"||t==="dark")d.setAttribute("data-theme",t);
d.classList.add("js")})();`

export interface ShellOptions {
  ctx: RenderContext
  variant: Variant
  page: VariantPage
  /** Absolute origin used for canonical, hreflang and Open Graph URLs. */
  origin: string
  /** Preview builds are hidden from search engines. */
  preview: boolean
  assets: { css: string[]; js: string[] }
}

export function renderDocument({ ctx, variant, page, origin, preview, assets }: ShellOptions): string {
  const { t, lang } = ctx
  const isHome = ctx.page === "home"
  const title = isHome ? t.meta.title : t.meta.usesTitle
  const description = isHome ? t.meta.description : t.meta.usesDescription
  const url = (path: string) => `${origin}${path}`
  const enPath = pagePath(ctx.page, "en")
  const svPath = pagePath(ctx.page, "sv")

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: person.name,
    jobTitle: t.person.role,
    url: url("/"),
    image: url(person.headshot),
    email: `mailto:${person.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Nyköping", addressCountry: "SE" },
    sameAs: [person.linkedin, person.github, person.x, person.instagram],
    worksFor: [
      { "@type": "Organization", name: "Sizable AB", url: person.sizable },
      { "@type": "Organization", name: "LearningWell" },
    ],
    knowsLanguage: ["sv", "en"],
    knowsAbout: [
      "Full-stack development",
      "Agentic software development",
      "TypeScript",
      "C#",
      ".NET",
      "React",
      "PostgreSQL",
      "Docker",
    ],
  }

  return `<!doctype html>
<html lang="${lang}" data-page="${ctx.page}" data-alt-en="${enPath}" data-alt-sv="${svPath}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${preview ? '<meta name="robots" content="noindex, nofollow">\n' : ""}<link rel="canonical" href="${url(pagePath(ctx.page, lang))}">
<link rel="alternate" hreflang="en" href="${url(enPath)}">
<link rel="alternate" hreflang="sv" href="${url(svPath)}">
<link rel="alternate" hreflang="x-default" href="${url(enPath)}">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="${variant.themeColor.light}">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="${variant.themeColor.dark}">
<meta property="og:type" content="${isHome ? "profile" : "website"}">
<meta property="og:site_name" content="${esc(person.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url(pagePath(ctx.page, lang))}">
<meta property="og:locale" content="${t.locale}">
<meta property="og:locale:alternate" content="${content[ctx.otherLang].locale}">
<meta property="og:image" content="${url("/static/og.png")}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.meta.ogImageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<script>${bootScript}</script>
${assets.css.map((href) => `<link rel="stylesheet" href="${href}">`).join("\n")}
${assets.js.map((src) => `<script type="module" src="${src}"></script>`).join("\n")}
${page.head ?? ""}
<script type="application/ld+json">${JSON.stringify(structuredData)}</script>
</head>
<body${page.bodyClass ? ` class="${esc(page.bodyClass)}"` : ""}>
${page.body}
</body>
</html>
`
}
