# Portfolio redesign

Three design variants of the new joakimjohansson.se, built from the same
content so they can be compared side by side. One of them will replace the
current site in the repository root.

| Variant     | Direction                                       | Test site                              |
| ----------- | ----------------------------------------------- | -------------------------------------- |
| `aurora`    | Dark, cinematic Nordic night with glass cards   | https://joakim-aurora.sizable.dev/     |
| `terminal`  | Light Swiss editorial with a tmux-style hero    | https://joakim-terminal.sizable.dev/   |
| `orchestra` | Light serif editorial with a conductor diagram  | https://joakim-orchestra.sizable.dev/  |

## Layout

- `content.ts`: all copy in English and Swedish. Every variant renders from it.
- `shared/site.ts`: routes, the `<head>` (SEO, hreflang, Open Graph, JSON-LD)
  and the inline boot script for language and theme.
- `shared/client.ts`: browser helpers (theme toggle, reveal on scroll).
- `shared/fonts.css`: self-hosted fonts; the files are copied from
  `node_modules/@fontsource*` at build time.
- `static/`: headshot, Open Graph image and favicon, served under `/static/`.
- `variants/<id>/`: `render.ts`, `styles.css` and `client.ts` for one variant.
- `hero-video/`: the tools that turn a generated clip into the v2 hero video.
- `sites/<id>/`: build output (`dist/`, ignored by Git) and the
  `.sizable-static-site.json` assignment for that variant's test site.

## Languages

English lives at `/` and `/uses/`, Swedish at `/sv/` and `/sv/uses/`. On a
first visit, the boot script picks Swedish when the browser prefers Swedish or
runs in the `Europe/Stockholm` time zone, and English otherwise. The choice is
stored in `localStorage` (`jj-lang`). The language link adds `?lang=xx`, which
stores the new choice. Crawlers are never redirected.

## Commands

```sh
bun redesign/build.ts                 # build all variants (preview: noindex)
bun redesign/build.ts aurora          # build one variant
bun redesign/serve.ts aurora 4101     # local server that rebuilds on every page load
```

Publish a variant's test site from its folder:

```sh
cd redesign/sites/aurora
bun /Users/jocke/code/m4-ansible/skills/publish-static-site/scripts/static-site.ts publish
```

Test builds carry `noindex` and a robots.txt that blocks crawlers. Build the
chosen variant with `--production --origin=https://joakimjohansson.se` when it
replaces the live site.
