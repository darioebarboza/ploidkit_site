# ploidkit.com

The site of Ploidkit: the landing page, the usage guide, the changelog, the downloads, the license and the terms of use, in English and in Spanish. A static site built with [Astro](https://astro.build). Private, like Ploidkit's own repository.

## What is written by hand and what by the release

| Path | Who writes it |
|---|---|
| `src/pages/`, `src/views/`, `src/components/`, `src/layouts/`, `src/styles/`, `src/*.ts`, `public/_headers`, `public/_redirects` | by hand, here |
| `src/logo.ts`, `public/favicon.svg`, `brand/*.svg` | `brand/logo.py` (see [brand/README.md](brand/README.md)) |
| `src/content/guide/*.md` | the release: Ploidkit's `docs/guide/`, with links to unpublished documents turned into text |
| `src/content/guide-es/*.md` | the release: the guide in Spanish, Ploidkit's `docs/guide/es/` |
| `src/content/changelog.md` | the release: the released sections of Ploidkit's `CHANGELOG.md` |
| `src/content/license.txt` | the release: Ploidkit's `LICENSE` |
| `public/install.sh`, `public/install.ps1` | the release: Ploidkit's `release/` |
| `public/downloads/` | the release: `VERSION` and the files of the last three versions |

Pushing a `vX.Y.Z` tag in the Ploidkit repository runs its `release` workflow, which builds the binaries, runs `release/site.sh` on a checkout of this repository, and pushes the commit `release vX.Y.Z` here. Do not edit the files the release writes: the next release replaces them. Change them in the Ploidkit repository.

`src/views/TermsEn.astro` and `TermsEs.astro` are a draft until a lawyer reviews them, and so is Ploidkit's `LICENSE`. `src/site.ts` holds the contact address the legal pages give.

## Two languages

English lives at `/`, Spanish at `/es/`, with the same paths below: `/guide/install/` and `/es/guide/install/`. Each page is a view in `src/views/` that takes the language; `src/pages/` and `src/pages/es/` only call it. The words of the pages are in `src/i18n.ts`, both languages side by side: a new text goes into both. The guide comes translated from Ploidkit; the changelog and the license are published in English, and the Spanish pages say so (the license page sums it up first).

Which language a visitor sees:

- The first time, the browser's: a browser whose first language is Spanish (`es`, `es-AR`, …) moves from an English page to the same page under `/es/`. Every other language gets English. A page under `/es/` stays in Spanish.
- The **EN | ES** switch in the header changes the language and remembers it in the browser (`localStorage`, key `ploidkit-lang`); from then on the choice wins over the browser's language. The terms of use say so.
- Without JavaScript nothing moves, and the switch is a plain link.

The choice runs in a short script at the top of `src/layouts/Base.astro`, before the page shows. Every page declares its other language with `hreflang`, so search engines index both; crawlers browse in English, so they are never moved.

## Hosting

Any static host that builds from this repository works. On Cloudflare Pages:

- **Framework preset:** Astro. **Build command:** `npm run build`. **Output directory:** `dist`.
- The Node version comes from `.node-version`.
- `public/_headers` and `public/_redirects` are Cloudflare's format: no cache for the install scripts and `VERSION`, security headers, and short addresses such as `/install`.
- Custom domain: `ploidkit.com`, and `www.ploidkit.com` redirected to it.

Every push to `main` deploys.

## Run it

Everything runs in Docker; the host needs nothing else.

**While you edit**, Astro's dev server, which reloads the page on every saved change:

```bash
docker compose up dev
```

Open http://localhost:4321. `Ctrl+C` stops it.

**As it will be published**, the built site served by nginx with the same addresses and headers as the host (`docker/nginx.conf` mirrors `public/_headers` and `public/_redirects`: change them together):

```bash
docker compose up --build
```

Open http://localhost:8080.

- The dev server keeps its dependencies in a volume. When `package-lock.json` changes (a pull that adds a package), it installs them again on its next start, which takes a few seconds more that once.
- The downloads page lists what is in `public/downloads/`, which only the release writes: locally it says no version is published yet.
- `docker build --target build .` builds the site alone, as the host does with `npm run build`.
