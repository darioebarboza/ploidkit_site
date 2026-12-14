# ploidkit.com

The site of Ploidkit: the landing page, the usage guide, the changelog, the downloads, the license and the terms of use. A static site built with [Astro](https://astro.build). Private, like Ploidkit's own repository.

## What is written by hand and what by the release

| Path | Who writes it |
|---|---|
| `src/pages/`, `src/components/`, `src/layouts/`, `src/styles/`, `src/*.ts`, `public/_headers`, `public/_redirects`, `public/favicon.svg` | by hand, here |
| `src/content/guide/*.md` | the release: Ploidkit's `docs/guide/`, with links to unpublished documents turned into text |
| `src/content/changelog.md` | the release: the released sections of Ploidkit's `CHANGELOG.md` |
| `src/content/license.txt` | the release: Ploidkit's `LICENSE` |
| `public/install.sh`, `public/install.ps1` | the release: Ploidkit's `release/` |
| `public/downloads/` | the release: `VERSION` and the files of the last three versions |

Pushing a `vX.Y.Z` tag in the Ploidkit repository runs its `release` workflow, which builds the binaries, runs `release/site.sh` on a checkout of this repository, and pushes the commit `release vX.Y.Z` here. Do not edit the files the release writes: the next release replaces them. Change them in the Ploidkit repository.

`src/pages/terms.astro` is a draft until a lawyer reviews it, and so is Ploidkit's `LICENSE`. `src/site.ts` holds the contact address the legal pages give.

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
docker compose up --build web
```

Open http://localhost:8080.

- After changing `package.json`, rebuild and drop the old dependencies: `docker compose down -v && docker compose build dev`.
- The downloads page lists what is in `public/downloads/`, which only the release writes: locally it says no version is published yet.
- `docker build --target build .` builds the site alone, as the host does with `npm run build`.
