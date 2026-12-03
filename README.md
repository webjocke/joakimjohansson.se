# joakimjohansson.se

The source of [joakimjohansson.se](https://joakimjohansson.se), Joakim Johansson's portfolio.

```bash
git clone git@github.com:webjocke/joakimjohansson.se.git
cd joakimjohansson.se
```

The live site is the `v2` design in `redesign/`, built with `bun run build` into `dist/` and published to joakimjohansson.se from there. The previous site (`index.html`, `src/`, `public/`) is kept for reference and still builds with `bun run build:legacy` and `bun run dev:legacy`; the sections below describe it.

A static portfolio built with semantic HTML, vanilla TypeScript, and CSS. Bun is used for local development, type checking, and production bundling. The production output has no server-side runtime and can be hosted by Caddy or any other static file server.

## Requirements

- [Bun](https://bun.com/) 1.3 or newer

## Development

Install dependencies and start the local development server:

```bash
bun install
bun run dev
```

The site is available at `http://localhost:3000` by default.

## Production build

```bash
bun run build
```

This recreates `dist/` and writes the complete static site there. The build includes `index.html`, hashed JavaScript and CSS bundles, local images and fonts, the favicon, and `robots.txt`.

To verify the TypeScript separately:

```bash
bun run typecheck
```

## Caddy

Copy the contents of `dist/` to a directory readable by Caddy, such as `/srv/portfolio`, and use:

```caddyfile
example.com {
    root * /srv/portfolio
    encode zstd gzip
    file_server
}
```

Bun is only needed to build the site; it is not required on the hosting server.

## Redesign

`redesign/` holds the next version of the site as design variants. Each one builds into `redesign/sites/<variant>/dist`:

```bash
bun redesign/build.ts v2          # build one variant
bun redesign/serve.ts v2 4104     # serve it locally, rebuilding on every page load
```
