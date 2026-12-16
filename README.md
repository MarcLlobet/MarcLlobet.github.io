# MarcLlobet.github.io

The portfolio of Marc Llobet, frontend engineer: [marcllobet.github.io](https://marcllobet.github.io/).

A static Next.js site that builds itself from GitHub: the projects are the repositories pinned on the profile, the archive is every repository tagged `demo`, and the bio is the GitHub bio. Nothing on the page is typed in twice. Every pull request gets its own preview, plus a Lighthouse and a bundle-size report compared with production.

- [Live site](https://marcllobet.github.io/)
- [/design](https://marcllobet.github.io/design): the design system, rendered by the same components as the site

## At a glance

|           |                                                                                       |
| --------- | ------------------------------------------------------------------------------------- |
| Framework | Next.js 15 (App Router, `output: export`), React 19, TypeScript only                  |
| Styling   | styled-components 6, design tokens in `app/GlobalStyles.tsx`, logical properties only |
| Data      | GitHub GraphQL API at build time, a committed fixture without a token                 |
| Motion    | One `requestAnimationFrame` loop, a hand-written WebGL triangle, CSS for the rest     |
| Hosting   | GitHub Pages: production at the root, each open PR under `/PR-<n>/`                   |
| Analytics | Umami, cookieless, production only                                                    |
| Tests     | Vitest + Testing Library, `html-validate` on rendered markup                          |

## Getting started

```bash
pnpm install
cp .env.example .env.local   # optional: GH_API_TOKEN for live data
pnpm dev                     # http://localhost:3000
```

| Command                       | What it does                                                             |
| ----------------------------- | ------------------------------------------------------------------------ |
| `pnpm dev`                    | Development server                                                       |
| `pnpm build`                  | Static export to `out/` (live data with a token, the fixture without)    |
| `pnpm test`                   | Vitest in watch mode (`pnpm exec vitest run` once)                       |
| `pnpm lint` / `pnpm lint:css` | ESLint / Stylelint on the CSS inside styled-components                   |
| `pnpm snapshot:fixtures`      | Refresh `app/data/fixtures/portfolio.json` from GitHub (needs the token) |

Node version: `.nvmrc`. Package manager: pnpm. JavaScript files are rejected; everything is TypeScript.

## How the site works

### Data

GitHub is the single source of truth, read **at build time**: `app/page.tsx` is an async Server Component that calls `getPortfolioData()` (`app/data/github.ts`) while `next build` renders the static export.

- **Featured projects:** the repositories pinned on the GitHub profile that also have the `demo` topic, in pin order (up to six). Each gets a case on the home page and its own page at `/projects/<name>`. With no pins nothing is featured, and the build warns about pins that lack the topic.
- **Archive:** the other public, non-fork repositories with the `demo` topic, newest first.
- **Tagline and detail:** the repository description, split at the first em dash: `Tagline — detail`.
- **Mockups:** drawn in code (`app/mockups`), not screenshots. `MOCKUP_BY_REPOSITORY` gives a project its own; otherwise a `mockup-<kind>` topic (`map`, `store`, `matrix`, `terminal`, `tiles`, `graph`) picks one, or the name does, so a new repository never breaks the build. They redraw at the exact size of their box.
- **Bio:** the GitHub profile bio, in the hero.

Set `GH_API_TOKEN` (and optionally `GH_API_USERNAME`) in `.env.local`. Without a token the build uses the fixture and says so; the deploy sets `PORTFOLIO_REQUIRE_LIVE_DATA=true`, so it fails rather than publish stale data.

```mermaid
flowchart LR
    subgraph gh["GitHub · source of truth"]
        api["GraphQL API<br/>pinned repos · 'demo' topic · bio"]
    end

    fixtures["fixtures/portfolio.json<br/>fallback when GH_API_TOKEN is unset"]

    subgraph build["Build time — next build"]
        fetch["getPortfolioData()<br/>app/data/github.ts"]
        pages["Static pages<br/>/ · /design · /projects/[name]"]
    end

    subgraph ci["CI — .github/workflows"]
        exportStep["output: export"]
        assemble["scripts/deploy-pages.ts<br/>assembles prod + every open PR's preview"]
        ghpages["GitHub Pages"]
    end

    api --> fetch
    fixtures -. fallback .-> fetch
    fetch --> pages
    pages --> exportStep
    exportStep --> assemble
    assemble --> ghpages
```

### Pages and runtime

Three routes share one root layout, so the menu and the theme never remount between them. A few small client systems, not a framework, supply copy, theme and motion.

```mermaid
flowchart TD
    layout["RootLayout<br/>app/layout.tsx"]
    menu["SiteMenu<br/>triangle button + full-screen menu"]
    reveal["PageReveal<br/>clip-path route transition"]

    layout --> menu
    layout --> reveal

    subgraph routes["Routes"]
        home["/<br/>Hero · ProjectCase × 6 · ArchiveIndex · Meta · SiteFooter"]
        design["/design<br/>the design system"]
        project["/projects/[name]<br/>ProjectContent"]
    end

    reveal --> home
    reveal --> design
    reveal --> project

    subgraph shared["Shared client systems"]
        copy["Copy<br/>app/content/copy.json → useCopy() / t()"]
        theme["Theme<br/>toggleTheme(), a View Transition sweep"]
        scene["ScrollScene<br/>one rAF loop: project reveal · accent · counter · WebGL triangle"]
    end

    menu --> theme
    menu --> copy
    home --> copy
    design --> copy
    project --> copy
    home --> scene
    design --> scene
```

### Navigation

There is no header. `SiteMenu` is the one piece of chrome on every page: a flat SVG of the impossible triangle in the top corner, on a square of its own.

- **Where you are** (the section in view and the project counter on the home page, the page's name elsewhere) opens out of the button on hover, on keyboard focus, and for a moment whenever it changes.
- **Pressed,** the menu covers the page, the same on a phone and a desktop: a modal `<dialog>` over a dimmed, blurred backdrop, with every section, the six projects, Design and a light theme switch. The triangle's beams slide apart; Close (with its Esc key cap) sits at the other end.
- **Accessibility:** the native modal dialog makes the page behind inert; focus starts on the current place and returns to the button; Escape or a click on the backdrop closes it; the page doesn't scroll behind it. The button's accessible name says where you are ("Menu, Projects, 2 of 6").
- **Keyboard:** ↑/↓ step through the home page's screens and Enter opens the project in view. The wheel and trackpad scroll freely, with no snapping.
- The footer repeats Design and the theme.

### Motion

`ScrollScene` runs the home page from one animation-frame loop: it reveals each project (`--p`, `--q`), sets the accent, rolls the menu's project counter and draws the impossible triangle: three real beams rendered with WebGL and a depth buffer, no 3D library, seen from the one angle where they look closed. Scrolling out of the hero slides the beams apart along their own axes, so the trick shows (the same gesture as the menu button); it closes again as it lands in the footer. The scroll progress is damped so it moves with a little weight. On `/design` it stays whole.

The Meta section's pipeline diagram lights one stage at a time from a single clock (`--beat`, a registered custom property), so its labels and screens can't drift apart when container queries hide and show screens.

Everything stays still with `prefers-reduced-motion`.

## Design

### Colour

Paper and ink, plus one signal colour per theme, the same flat value everywhere a project is marked:

| Theme          | Ground    | Signal              | Contrast                  |
| -------------- | --------- | ------------------- | ------------------------- |
| Dark (default) | `#0E0E0C` | acid lime `#D5EF2C` | 14.9:1                    |
| Light          | `#F4F1EB` | magenta `#C4157A`   | 5.0:1 (4.5:1 on surfaces) |

Lime disappears on paper (1.15:1), so the light theme has its own signal rather than a dimmed lime. Every text colour meets WCAG AA in both themes; `--color-key-text` is the signal as text. The six `--accent-*` slots stay independent, so a second colour can take some of them later.

### Typography

Two variable fonts, both under the SIL Open Font License, self-hosted from `app/public/fonts`:

- **Bricolage Grotesque** (`--font-sans`, weights 400–500, optical size 12–96) for names, headings and running text. The optical size follows the font size: headings get the tight display cut, paragraphs the sturdier text cut.
- **JetBrains Mono** (`--font-mono`, weights 400–500) for labels, counters and metadata, always in small uppercase.

Both files are cut down to what the site uses: 55 kB and 13 kB, down from 98 kB and 114 kB. They keep Basic Latin, Latin-1 and the few symbols on the page, weights 400–500 only, and only the kerning, mark and case features. To use another weight or character, re-cut them from the upstream variable fonts with [fontTools](https://github.com/fonttools/fonttools) (`pip install fonttools brotli`):

```sh
# Bricolage Grotesque: pin width, keep opsz, limit weight
fonttools varLib.instancer "BricolageGrotesque[opsz,wdth,wght].ttf" wdth=100 wght=400:500 -o bricolage.ttf
pyftsubset bricolage.ttf --flavor=woff2 --output-file=BricolageGrotesque-Variable.woff2 \
  --layout-features=kern,mark,mkmk,ccmp,locl,case \
  --unicodes="U+0020-007E,U+00A0-00FF,U+0131,U+013F-0140,U+0152-0153,U+2013-2014,U+2018-201D,U+2022,U+2026,U+20AC,U+2190-2193"

# JetBrains Mono: limit weight
fonttools varLib.instancer "JetBrainsMono[wght].ttf" wght=400:500 -o mono.ttf
pyftsubset mono.ttf --flavor=woff2 --output-file=JetBrainsMono-Variable.woff2 \
  --layout-features=ccmp,locl,case,mark,mkmk,kern \
  --unicodes="U+0020-007E,U+00A0-00FF,U+2013-2014,U+2018-201D,U+2022,U+2026,U+2190-2193,U+2197,U+21B5,U+232B"
```

Use the tokens, never a font name, so a future change happens in one place (`GlobalStyles.tsx`).

### Layout and tokens

- **Spacing:** the `--space-*` tokens (`--space-3xs` to `--space-2xl`, plus the fluid `--space-gutter`, `--space-section`, `--space-head-end`). `--spacing` is a legacy alias of `--space-s`.
- **Display sizes:** `--text-section` for section titles, `--text-project` for project names.
- **Corners:** two steps. `--radius-s` (4px) for small marks (key caps, tags, the focus ring); `--radius-m` (8px) for every box you look into or press (the menu button, mockup frames, the Meta screens). Lines and colour squares stay square.
- **Section heads:** one row per section (`SectionHead`): the title, with a small caption on its baseline.
- **Logical properties only** (`inline-size`, `inset-block-start`, `margin-inline-end`…), so the layout works in any writing direction. Stylelint enforces it, and also rejects `vw` widths (they include the scrollbar) and `vh` (use `svh`/`dvh`).
- **Sections** are at least one screen tall, never squeezed into exactly one.

## Quality checks

Every pull request runs two workflows. Nothing here fails a merge on a lab number; the checks that block are the deterministic ones.

| Workflow   | Job                         | What it does                                                                                                                                     | Blocks?                 |
| ---------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------- |
| **Checks** | Format, lint and unit tests | No `.js` files ([ts-only](https://github.com/MarcLlobet/ts-only)), Prettier, ESLint, Stylelint, Vitest (with `html-validate` on rendered markup) | Yes                     |
| **CI**     | build                       | Static export, then `scripts/deploy-pages.ts` assembles production plus every open PR's preview                                                  | Yes                     |
|            | Bundle size                 | gzip size of the home page's first load, all JS and all CSS, compared with production                                                            | Warns on +10% and +1 kB |
|            | deploy                      | Publishes to GitHub Pages; comments the preview link                                                                                             | Yes                     |
|            | lighthouse                  | Lighthouse on the preview **and** on production, compared                                                                                        | Warns on a 5-point drop |

The **Remove PR preview** workflow deletes a preview when its PR closes.

### Bundle size

`scripts/bundle-size/` measures the gzip size of the home page's first load (its HTML plus the JavaScript and CSS it references), of all JavaScript chunks and of the CSS files. Both builds are already in the Pages artifact, so nothing is built twice. The PR comment shows this PR, production and the change; growth over 10% and over 1 kB raises a warning on the check. Thresholds: `scripts/bundle-size/measure.ts`.

### Lighthouse

Once the preview is deployed, [`treosh/lighthouse-ci-action`](https://github.com/treosh/lighthouse-ci-action) audits **two** URLs in the same job: this PR's preview and production. Mobile, median of 3 runs each; same runner and throttling, so the change is the code's, not the machine's.

`scripts/lighthouse/` turns the results into:

- Lighthouse-style score gauges for the PR, each with its change against production underneath ("+3 vs prod"), published to the `lighthouse-gauges` branch with [`peaceiris/actions-gh-pages`](https://github.com/peaceiris/actions-gh-pages);
- a sticky PR comment ([`marocchino/sticky-pull-request-comment`](https://github.com/marocchino/sticky-pull-request-comment)) and job summary: the four scores, LCP, CLS, TBT and JavaScript transferred, as **This PR · Production · Change**;
- a warning on the check when a score drops 5 points or more.

Lab runs wobble, so small changes count as noise: 2 points for a score, 100 ms for LCP, 0.01 for CLS, 50 ms for TBT, 1 kB for JavaScript. The comparison logic and thresholds live in `scripts/lighthouse/compare.ts` (tested in `compare.test.ts`); absolute thresholds for the PR itself are in `lighthouserc.json`. SEO skips `is-crawlable`, since previews are `noindex` on purpose. The Umami script is blocked in both audits (`blockedUrlPatterns`): it only loads on production, so it would otherwise count against production alone. Field data from real visitors comes from Umami.

## Analytics

[Umami](https://umami.is/) (cookieless, no consent banner) is the only analytics tool and the source of truth for traffic. It loads only on the production build: never locally, on forks, or on PR previews.

- **Setup:** create the site in Umami and add its website ID as the `UMAMI_WEBSITE_ID` repository variable (_Settings → Secrets and variables → Actions → Variables_).
- **Page views** are tracked automatically, client-side route changes included — but not the `#hash` that `useSectionHash` rewrites while scrolling (`data-exclude-hash`); section views are events instead.
- **What's seen:** `useTrackViews` sends `section_viewed` and `project_viewed` once per page session, when a section or project becomes current (the same centre-band rule as the hash and the nav). Events tracked before Umami loads are queued.
- **Web Vitals and JS errors** are collected by Umami itself (`data-performance`, `data-errors`).
- **Events** live in the tracking plan in `app/analytics.ts`. Outbound links go through `<ExternalLink>`, whose `event` (from `EVENT`, e.g. `EVENT.CONTACT_CLICKED`) and `props` render Umami's `data-umami-event` attributes — no click handlers; `trackEvent()` does the same for any other element.

| Event                  | Props                                                       |
| ---------------------- | ----------------------------------------------------------- |
| `project_link_clicked` | `project`, `link` (demo · code), `location` (case · detail) |
| `contact_clicked`      | `location` (hello · footer)                                 |
| `section_viewed`       | `section` (hero · projects · archive · meta · site-footer)  |
| `project_viewed`       | `project`                                                   |

### When the site rebuilds

The **CI** workflow builds and deploys on every push to `main`, by hand from the Actions tab, and when another repository sends a `refresh-portfolio` event:

```bash
gh api repos/MarcLlobet/MarcLlobet.github.io/dispatches -f event_type=refresh-portfolio
```

Adding that step to a project's own deploy workflow (with a token allowed to dispatch to this repo) puts its changes on the portfolio right away.

## Roadmap

- End-to-end tests (Playwright) for the menu, keyboard stepping and theme
- Screenshots per PR alongside the Lighthouse and bundle reports
- Dependabot, and actions pinned to commit SHAs
- A link checker
- Topic pages: `ui`, `algorithms`, `tools`… each listing its repositories, the way `demo` does today

---

> Made with care by Marc Llobet
