<div align="center">

<img src=".github/assets/banner.svg" alt="BothyBox. One box. Nothing hidden. Home for everything you run." width="100%" />

**Home for everything you run.**
<br/>The website at [bothybox.com](https://bothybox.com): the story, the install guide, the documentation and the releases.

<img src=".github/assets/divider.svg" alt="" width="100%" />

</div>

# bothybox.com

The website of [BothyBox](https://github.com/BothyBox/bothy). Static, prerendered, built from this repository and from
the product at the version `product.json` pins. React 19 renders the pages at build time only; the one script
that ships (`src/enhance.ts`) adds copy buttons, docs search and the install menu, and no page needs it.

```
npm ci
npm run build        # tsc, client build, SSR build, prerender into dist/
bash scripts/verify-dist.sh
npm test
npm run check:sky    # opt-in: pixel-sampled sky contrast, 8 hours x 2 viewports (needs a build; stills in .check-sky/)
```

## Quality gates, and how to run each one

Every gate below runs against a fresh build (`npm run build`). The build needs the network once, to fetch the
product. CI runs everything on every pull request and push to main (`.github/workflows/ci.yml` and `browser.yml`; the
browser checks also run nightly).

| Command | What it protects | In CI |
|---|---|---|
| `npm run format:check`, `npm run lint`, `npm run typecheck` | Style, obvious bugs, types | `checks` |
| `npm test` | Unit tests: docs safety, console fixtures against the product's shapes, sky maths, these gates' own rules (`test/budgets-meta.test.mjs` feeds each rule a page that breaks it) | `checks` |
| `npm run check:assets` | Every sky photograph has a CC0 provenance entry with a matching sha256, and fits its byte budget (40 KB desktop, 20 KB phone, 300 KB all) | `checks` |
| `npm run check-console` | The rendered console (`src/console/generated/`) is current with its fixtures and the console's stylesheets | `checks` |
| `bash scripts/verify-dist.sh` | Every route exists, no physical left/right in the CSS, search index not empty, then `check:links` (every internal href, src and `#fragment` resolves to a file and an id) and `check-public` (no off-allowlist doc, tailnet address or credential shape in the output) | `checks` |
| `npm run check:meta` | The offline Lighthouse-like audit: `lang`, charset, viewport, a unique non-empty title, a meta description, the canonical equal to origin + path, exactly one level-1 heading (`aria-level` counts), no skipped heading level, no duplicate id, `target=_blank` with `rel=noopener`, every `<img>` with `alt` and `width`/`height` (CSS-sized `/sky/` backdrops exempt), and **no request to another origin** from any HTML, CSS or JS file (so nothing third-party can block rendering, and the site works offline). Known issues owned by a later slice are listed in `KNOWN` and print as warnings | `checks` |
| `npm run check:budgets` | Gzip bytes per route and asset class (table below). `--propose` prints measured + 15 % for every row; `--json` for tooling | `checks`, table in the job summary |
| `npm run check:dist` | `verify-dist.sh`, `check:meta` and `check:budgets` in one go | - |
| `npm run check:story` | Chromium: the console demo plays from real wheel, key and touch scrolling at seven viewports, with WebGL off, the sky blocked and reduced motion | `browser.yml` |
| `npm run check:sky` | Chromium: WCAG 2.2 and APCA contrast of every text element over the sky, from pixels, 8 hours x desktop and phone (`check:sky:full`: 48 hours) | as above; table uploaded as `site-contrast` |
| `npm run check:a11y` | Chromium: axe-core (serious/critical fail) on every page at 1440 and 390, text contrast outside the story, 320px reflow | as above |
| `npm run screenshots` | Not a gate. Home at 06:30, 13:00 and 22:00 plus Install and the docs index, desktop and phone, into `.screenshots/` | every run, uploaded as `site-screenshots`; never blocks |

The browser checks need a Chromium: playwright-core's own (`npx playwright-core install --only-shell chromium`) or
`CHROMIUM_PATH`. CI caches the headless shell under the playwright-core version, so it downloads once per version.

### Byte budgets

Measured 2026-11-18 at 5f6bd95; limits are those plus about 15 %, in `scripts/check-budgets.mjs` (`LIMITS`). gzip at
zlib's default level, which is what a static host sends. First load is the HTML, the scripts and stylesheets it
names, its non-lazy images, and the one still-sky photograph its stylesheet picks (the largest of the hours, since the
hour decides). The sky island (`mount`, `progress`, `enhance-sky`, reached only by `import()`) is not first load: the
page is complete without it, so it has its own cap.

| Budget | Measured KB | Limit KB | Design budget |
|---|---:|---:|---:|
| First load `/`, desktop | 72.8 | 84 | 120 |
| First load `/`, phone | 57.8 | 67 | 60 |
| First load, worst other route (docs/configuring), desktop / phone | 69.6 / 54.6 | 81 / 63 | |
| HTML: home / largest page / largest doc | 13.5 / 10.1 / 10.4 | 16 / 12 / 12 | |
| JS entry (with static imports) | 3.1 | 4 | |
| JS lazy sky island | 15.8 | 19 | |
| JS, all shipped | 18.9 | 22 | |
| CSS, all | 24.3 | 28 | |
| Lazy images on `/` (scene backdrops, the `<picture>` still) | 104.4 | 121 | |
| Search index | 37.0 | 43 | |
| Share cards and icons (`og/`, `apple-touch-icon`, `icon-192`/`512`, `site.webmanifest`), raw | 297.9 | 343 | |
| All of `dist/` without those, raw | 1889 | 2560 | |

Share cards, home-screen icons and the manifest are fetched by a link unfurler or an "add to home screen", never by a
page load, so they have their own row and stay out of the `dist/` total; `check:seo` also caps each card at 120 KB.

The script warns when a row passes the design budget. The
phone first load has 2.2 KB left under the design's 60 KB: the stylesheet (24 KB of the 58) is where to look first.
To raise a limit, change `LIMITS` in the PR that grows the page and say why.

## The product, and which version of it

The docs pages are the product's `docs/guide`, the console on the home page is drawn with the product's stylesheets,
and the console tests compare against two of its files. `product.json` pins the tag; the npm `pre` scripts fetch it into
`.product/` (not committed). To move the site to a new release, change `ref`, then run `npm run render-console`,
`npm run refresh-releases` and `npm test`. To build against a checkout of your own:
`SITE_REPO_ROOT=../bothy npm run build`.

## What it renders, and from where

| Page | Source |
|---|---|
| Home, Install | `src/i18n/en.ts` (every word) and `src/facts.ts` (what the lab proof covered) |
| Docs | the Markdown listed in `docs-allowlist.json`, rendered by `src/docs/` |
| Releases | `fixtures/releases.json`, a committed snapshot. The build needs no network. `npm run refresh-releases` rewrites it from GitHub; review the diff and commit it |

## Keeping private things out

Two guards, both in the build and re-checked on the output by `scripts/check-public.mjs`:
only files in `docs-allowlist.json` render (and anything under `kb`, `claude-notes`, `secrets`, `credentials` or
`.env*` is refused even if listed), and every rendered document and every output file is scanned for the shapes in
`leak-patterns.json` (a tailnet (CGNAT range) address, `.ts.net` names, token prefixes, key blocks, the owner's
machine names). `docs/kb` is never rendered; a link to it becomes plain text.

## One build, two homes

`src/config.ts` is the only place that knows the address. `SITE_ORIGIN` (default `https://bothybox.com`) feeds the
canonical links, sitemap, robots and `CNAME`; `SITE_BASE` (default `/`) is the mount path. A build for a box has no
public origin: `SITE_ORIGIN= SITE_BASE=/ npm run build` emits no canonical, sitemap or CNAME. No Host() rules or
edge assumptions: it is plain files.

## Search and share previews

`src/seo.ts` is one row per page: title (at most 60 characters), description (110 to 160), and which share image.
`src/seo-head.ts` turns the row into the head: title, description, theme-color, canonical, Open Graph, Twitter card,
icons and manifest, and on the home page JSON-LD (`WebSite` and `SoftwareApplication`: Linux, free, the product's
FSL-1.1-MIT licence; no rating, review or price). `npm run check:seo` (also run by `verify-dist.sh`) checks the built pages,
the sitemap, robots.txt and the 404 page against the table, and fails on a missing field or a value out of range.

The share images (`public/og/*.jpg`, 1200 x 630 JPEG, under 120 KB each), `favicon.svg` and the PNG icons are drawn
by `npm run og` from the CC0 sky photographs and the BothyBox mark in `src/brand/cube.ts`, contrast-checked line by line with the S4 maths, and
committed with `public/og/PROVENANCE.json` (bytes, sha256, renderer, font, contrast). Re-run it after changing a
card's words in `src/seo.ts`: the check fails until the images match. They are not loaded by any page, so they sit
outside the photograph budget in `check-assets.mjs`.

The mark (the Cube icon and the drawn wordmark, chosen 2026-11-18) has
one source, `src/brand/cube.ts`: the header and footer lockup (`components/Brand.tsx`), the icons, the share cards, and
the first-visit intro (`src/brand/splash.ts`, a lazy chunk: the sky alone, the Cube opens, and the page assembles
round the lockup as it flies into the header). `splash-gate.ts` decides in an inline head script before the first
paint: once per browser session, home page only, never with reduced motion or a blocked sessionStorage, never under
automation; it hides only visually (`bb-intro`, `styles/intro.css`) and gives up at 3.5 s. `?splash=1` forces it,
`?splash=0` stops it, `?splash=hold` builds it paused for a screenshot harness (`window.__bbSplash.seek(ms)`).

## Hebrew

Add `src/i18n/he.ts` (typed as `Messages`), register it in `src/i18n/locales.ts` with `dir: 'rtl'`, and add it to
`ENABLED_LOCALES`. Routes, `lang`/`dir`, `hreflang` and the language switcher follow. The stylesheet uses logical
properties only (`verify-dist.sh` fails on `left`/`right`).

## Deploying

bothybox.com is served by GitHub Pages, source **GitHub Actions**.

- **A merge to `main` deploys** (`.github/workflows/pages.yml`), after `npm test` and `verify-dist.sh`. By hand:
  `gh workflow run pages.yml`.
- DNS is at Cloudflare, **DNS only (grey cloud)**: four `A` records for the apex (`185.199.108.153`, `.109.153`,
  `.110.153`, `.111.153`), the four matching `AAAA` records, and `www` as a `CNAME` to `bothybox.github.io`. The domain
  is verified in the organisation's settings, so nobody else can claim it. The build writes `dist/CNAME` from
  `SITE_ORIGIN`.
- To roll back, revert the commit on `main`.

## Licence

All rights reserved: you may read this repository and open pull requests, nothing more. See [LICENSE](LICENSE).
The product itself, [BothyBox/bothy](https://github.com/BothyBox/bothy), is free to use under FSL-1.1-MIT.
