# MarcLlobet.github.io

## Motivation

This project is a modern, performant, and visually engaging personal portfolio and playground. The main goal is to showcase projects, technical skills, and creative UI/UX solutions using the latest web technologies, with a strong focus on animation, interactivity, and code quality.

- [Demo](https://marcllobet.github.io/)
- [Design](https://marcllobet.github.io/design) with visual guidelines
- [Storybook](<(https://marcllobet.github.io/storybook)>) with UI components

## Architecture

Nothing here is hand-authored content: every repository card is fetched from GitHub at build time, every route shares the same clip-path page transition, and the page itself is a single animation-frame loop rather than a pile of scroll listeners.

### Build & deploy

GitHub is the only source of truth. `getPortfolioData()` reads it once per build; a committed fixture stands in only when no API token is available, and the deploy itself refuses to fall back to it.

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

### Runtime

Three routes share one root layout, so the menu and its theme state never remount between them; a handful of small, independent client systems — not a framework — supply copy, theme and motion to whichever route is on screen.

```mermaid
flowchart TD
    layout["RootLayout<br/>app/layout.tsx"]
    nav["SiteMenu<br/>fixed triangle button and menu"]
    reveal["PageReveal<br/>clip-path route transition"]

    layout --> nav
    layout --> reveal

    subgraph routes["Routes"]
        home["Home — /<br/>Hero · ProjectCase list · ArchiveIndex · SiteFooter"]
        design["/design<br/>design-system showcase"]
        project["/projects/[name]<br/>ProjectContent"]
    end

    reveal --> home
    reveal --> design
    reveal --> project

    subgraph shared["Shared client systems"]
        copy["Copy<br/>copy.json → useCopy() / t()<br/>registerCopy() merges lazy chunks"]
        theme["Theme<br/>toggleTheme()<br/>View Transitions circular reveal"]
        scene["ScrollScene<br/>one rAF loop:<br/>reveal · accent colour · locator counter · WebGL triangle"]
    end

    nav --> theme
    nav --> copy
    home --> copy
    design --> copy
    project --> copy
    home --> scene
    design --> scene
```

## Development

```bash
pnpm dev             # Start development server
pnpm build           # Build for production (fetches data from GitHub)
pnpm test            # Run tests
pnpm storybook       # Start Storybook
pnpm lint:css        # Lint the CSS inside styled-components
```

### Layout principles

- **Spacing scale**: use the `--space-*` tokens from `GlobalStyles.tsx` (`--space-3xs` to `--space-2xl`, plus the fluid `--space-gutter`, `--space-stack`, `--space-rail`). `--spacing` is a legacy alias of `--space-s`.
- **Logical properties only**: inline/block instead of width/height and left/right, enforced by Stylelint.
- **Navigation works without JavaScript**: the section rail, the skip link and the scroll-to-top button are plain `#anchor` links; `scroll-behavior: smooth` animates them (except with reduced motion), and the scroll-to-top button fades in with a CSS scroll-driven animation. JavaScript only adds the highlight of the current section.
- **Colour contrast**: every text colour meets WCAG AA (4.5:1) in both themes. Use `--color-accent` for shapes and large letters, and `--color-accent-text` when the accent colours normal-size text.

### Style checks

**Stylelint** (`stylelint.config.ts`) lints the CSS written in styled-components. Besides catching invalid or duplicated declarations, it only allows logical properties (`inline-size`, `inset-block-start`, `margin-inline-end`, `text-align: start`…) so the layout works in any writing direction, rejects `100vw`/`100dvw` widths (they include the scrollbar and cause sideways scrolling) and `vh` (use `svh`/`dvh`, which account for the mobile browser bars). It runs on every pull request in the **Checks** workflow.

## Data Source

GitHub is the single source of truth, read **at build time**: `app/page.tsx` is an async Server Component that calls `getPortfolioData()` (`app/data/github.ts`) while `next build` renders the static export. No JSON files are generated or committed.

- **Repositories**: public, non-fork repos with the `demo` topic, newest first
- **Featured projects**: exactly the repos pinned on the GitHub profile that also have the `demo` topic, matched by their git name, in pin order (up to six). Each gets a full-screen case; the other `demo` repos are listed in the Archive. There is no fallback: with no pins, nothing is featured, and the build warns about pins that lack the `demo` topic.
- **Tagline and detail**: the repo description, split at the first em dash: `Tagline — detail`.
- **Mockups**: drawn in code by the portfolio (`app/mockups`), not taken from each repo. `MOCKUP_BY_REPOSITORY` gives a project its own mockup; otherwise a `mockup-<kind>` topic (`map`, `store`, `matrix`, `terminal`, `tiles`, `graph`) picks one, or one is chosen from the name, so a new repo never breaks the build. Mockups redraw at the exact size of their 2:1 box, build up as the project scrolls in and play a loop on hover.
- **Preview images**: `.github/preview.png` in each repo (the OpenGraph social preview was unreliable); kept in the data for the social card, no longer shown on the page
- **Bio**: the GitHub profile bio, shown in the About overlay

### Motion

`ScrollScene` directs the page from one animation frame loop: it reveals each project (`--p`, `--q`), sets the accent of the project in view, runs the menu's project counter and flies the impossible triangle (three real beams drawn with WebGL and a depth buffer, seen from the one angle where they look closed; no 3D library) in the hero: scrolling out of it takes it apart, so the trick shows, and it closes again as it lands in the footer. Its three beams slide out along their own axes, the same gesture as the menu button; the scroll progress is damped so it moves with a little weight. Everything stays still with `prefers-reduced-motion`.

There is no header. `SiteMenu` is the site's one piece of chrome, the same on every page: a small, flat drawing of the impossible triangle fixed in the top corner, on a square of its own. Where you are (the section in view and the project counter on the home page, the page's name elsewhere) opens out of it on hover, on keyboard focus, and for a moment whenever it changes, then folds back. Pressed, the menu covers the page, the same on a phone and a desktop: a modal `<dialog>` over a dimmed, blurred backdrop, with every section in large type, the projects, the design page and a light theme switch. Its own copy of the button sits in the same corner, where the triangle's beams slide apart, and a Close button with its Esc key sits at the other end. The native modal dialog makes the page behind inert, so focus stays in the menu; focus starts on where you are, Escape or a click on the backdrop closes it, and focus returns to the button. The page doesn't scroll behind it. The footer repeats Design and the theme. ↑/↓ and Enter step through the home page's screens from the keyboard; the wheel and trackpad scroll freely.

Set `GH_API_TOKEN` (a token that can read public repos) and optionally `GH_API_USERNAME` in `.env.local`, as in `.env.example`. With the token set, `pnpm snapshot:fixtures` refreshes the fixture from GitHub, so the build without a token shows the current projects, pins and descriptions. Without a token the build uses `app/data/fixtures/portfolio.json` and says so; the deploy sets `PORTFOLIO_REQUIRE_LIVE_DATA=true`, so it fails rather than publish fixtures.

### When the site rebuilds

The **CI** workflow builds and deploys on every push to `main`, by hand from the Actions tab, and when another repository sends a `refresh-portfolio` event:

```bash
gh api repos/MarcLlobet/MarcLlobet.github.io/dispatches -f event_type=refresh-portfolio
```

Adding that step to a project's own deploy workflow (with a token allowed to dispatch to this repo) puts its changes on the portfolio right away.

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

### Performance checks

Every PR's preview home page gets a Lighthouse run (mobile, median of 3; `is-crawlable` skipped, since previews are `noindex` on purpose) once it's deployed, via [`treosh/lighthouse-ci-action`](https://github.com/treosh/lighthouse-ci-action). `scripts/lighthouse/` only writes Lighthouse-style score gauges plus a summary; [`peaceiris/actions-gh-pages`](https://github.com/peaceiris/actions-gh-pages) publishes the gauges to the `lighthouse-gauges` branch and [`marocchino/sticky-pull-request-comment`](https://github.com/marocchino/sticky-pull-request-comment) posts the summary, updated on each push. Thresholds live in `lighthouserc.json` and only warn for now. Field data from real visitors comes from Umami (`data-performance`).

### Bundle size

Every build gets a **Bundle size** check: the gzip size of the home page's first load (its HTML plus the JavaScript and CSS it references), of all JavaScript chunks and of the CSS files. On a pull request it compares them with production — both builds are already in the Pages artifact, so nothing is built twice — and posts them as a PR comment, updated on each push. Growth over 10 % (and over 1 kB) raises a warning on the check, without failing it; the thresholds live in `scripts/bundle-size/measure.ts`.

## Design

### Color Palette

The color palette is built around a deep, near-black background to create visual depth and reduce distraction, allowing typography to take a leading role. Warm, light-infused tones are used for headings to introduce each project as a clear visual statement, while restrained neutrals support body text and maintain readability. Accent color is applied sparingly to add contrast and guide interaction without overwhelming the content, reinforcing an editorial, intentional approach to color.

The site supports both light and dark (default) themes.

### Typography

Two variable fonts, both under the SIL Open Font License and served from `app/public/fonts`:

- **Bricolage Grotesque** (`--font-sans`, weights 400–500, optical size 12–96) for names, headings and running text.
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

## Roadmap

### To Do

- Add e2e testing
- Add contact details
- Improve SEO metrics with Lighthouse and SpeedInsights

#### Ideas

**Dynamic topic-based pages**: The `demo` topic currently determines which repos are displayed. This could be extended so that topics like `ui`, `algorithms`, or `tools` generate dedicated pages dynamically, each showing their respective repositories.

### Done

- Fluid, breakpoint-light responsive layout
- Build-time data fetching; rebuilds triggered by pushes and other repositories
- Review accessibility (html-validate added)
- Migrate from Vite to Next.js (App Router)
- Component architecture with co-located styles, stories, and tests
- Custom Storybook theme
- Design system showcase page (`/design-system`)
- SSR support for Styled Components
- Support for horizontal viewport
- Custom favicon
- Improved CI pipeline
- Mobile-responsive UI
- Unit testing setup
- Preview images for all projects
- State management architecture
- Scroll-to-top feature
- Pre-commit hooks with Husky

---

> Made with care by Marc Llobet
