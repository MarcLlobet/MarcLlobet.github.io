<div align="center">

# Marc Llobet · portfolio

**[marcllobet.github.io](https://marcllobet.github.io/)** · [design system](https://marcllobet.github.io/design)

A static portfolio that builds itself from GitHub.

[![CI](https://github.com/MarcLlobet/MarcLlobet.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/MarcLlobet/MarcLlobet.github.io/actions/workflows/deploy.yml)
[![Checks](https://github.com/MarcLlobet/MarcLlobet.github.io/actions/workflows/checks.yml/badge.svg)](https://github.com/MarcLlobet/MarcLlobet.github.io/actions/workflows/checks.yml)

![Next.js](https://img.shields.io/badge/Next.js_15-000?logo=nextdotjs&logoColor=fff)
![React](https://img.shields.io/badge/React_19-149ECA?logo=react&logoColor=fff)
![TypeScript only](https://img.shields.io/badge/TypeScript_only-3178C6?logo=typescript&logoColor=fff)
![styled-components](https://img.shields.io/badge/styled--components-DB7093?logo=styledcomponents&logoColor=fff)
![WebGL](https://img.shields.io/badge/WebGL-990000?logo=webgl&logoColor=fff)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=fff)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-222?logo=githubpages&logoColor=fff)
![Umami](https://img.shields.io/badge/analytics-Umami-D5EF2C)

</div>

## ✨ What it is

- **Projects come from GitHub.** Pinned repos with the `demo` topic are the featured projects; the rest of the `demo` repos are the archive; the profile bio is the intro. Nothing is typed twice.
- **One menu, everywhere.** No header: an impossible triangle in the corner opens a full-screen menu.
- **Motion with a purpose.** A WebGL triangle that comes apart as you scroll, mockups drawn in code, and stillness with `prefers-reduced-motion`.
- **Every pull request gets a preview**, with Lighthouse and bundle size compared against production.

## 🚀 Getting started

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

| Command                  | What it does                                           |
| ------------------------ | ------------------------------------------------------ |
| `pnpm build`             | Static export to `out/`                                |
| `pnpm test`              | Unit tests (Vitest)                                    |
| `pnpm lint` · `lint:css` | ESLint · Stylelint                                     |
| `pnpm snapshot:fixtures` | Refresh the offline data from GitHub (needs the token) |

Without `GH_API_TOKEN` (see `.env.example`) the build uses a committed fixture, so it works offline.

## 🧭 How it works

```mermaid
flowchart LR
    gh[GitHub API] --> build[next build] --> pages[GitHub Pages]
    pr[Pull request] --> build
    build --> preview["Preview /PR-n/"]
```

The data is read once, at build time. Pushing to `main` deploys; any repository can trigger a rebuild with a `refresh-portfolio` event.

```mermaid
flowchart TD
    layout[Root layout] --> menu[Triangle menu]
    layout --> home[Home] & project[Project pages] & design[Design system]
    home --> scene["Scroll scene<br/>(WebGL triangle)"]
```

## ✅ On every pull request

| Check              | What it does                                            | If it goes wrong |
| ------------------ | ------------------------------------------------------- | ---------------- |
| 🧹 **Checks**      | No `.js` files, Prettier, ESLint, Stylelint, unit tests | Fails            |
| 🌐 **Preview**     | Deploys the PR to `/PR-<n>/` and comments the link      | Fails            |
| 📦 **Bundle size** | gzip sizes, this PR vs production                       | Warns at +10%    |
| 🔦 **Lighthouse**  | Scores and web vitals, this PR vs production            | Warns at −5 pts  |

## 🎨 Design

- **Type:** Bricolage Grotesque and JetBrains Mono, both trimmed to what the site uses (68 kB together).
- **Colour:** one signal colour per theme, acid lime on dark and magenta on light, both above WCAG AA.
- **Layout:** design tokens for spacing, type sizes and corners; logical CSS properties only.
- **Accessibility:** a real modal menu, keyboard steps (↑ ↓ ↵), visible focus, AA contrast.

Everything is on show at [/design](https://marcllobet.github.io/design).

<details>
<summary>Re-cutting the fonts</summary>

Both fonts keep Basic Latin, Latin-1 and a few symbols, weights 400–500, and only the kerning, mark and case features. To add a weight or a character, re-cut them from the upstream variable fonts with [fontTools](https://github.com/fonttools/fonttools):

```sh
fonttools varLib.instancer "BricolageGrotesque[opsz,wdth,wght].ttf" wdth=100 wght=400:500 -o bricolage.ttf
pyftsubset bricolage.ttf --flavor=woff2 --output-file=BricolageGrotesque-Variable.woff2 \
  --layout-features=kern,mark,mkmk,ccmp,locl,case \
  --unicodes="U+0020-007E,U+00A0-00FF,U+0131,U+013F-0140,U+0152-0153,U+2013-2014,U+2018-201D,U+2022,U+2026,U+20AC,U+2190-2193"

fonttools varLib.instancer "JetBrainsMono[wght].ttf" wght=400:500 -o mono.ttf
pyftsubset mono.ttf --flavor=woff2 --output-file=JetBrainsMono-Variable.woff2 \
  --layout-features=ccmp,locl,case,mark,mkmk,kern \
  --unicodes="U+0020-007E,U+00A0-00FF,U+2013-2014,U+2018-201D,U+2022,U+2026,U+2190-2193,U+2197,U+21B5,U+232B"
```

</details>

## 📊 Analytics

[Umami](https://umami.is/): cookieless, no banner, production only. It records page views, which sections and projects are seen, and clicks on project and contact links. The events are typed in `app/analytics.ts`.

## 🗺️ Next

- [ ] End-to-end tests for the menu and the keyboard
- [ ] Screenshots on every PR
- [ ] Dependabot, and actions pinned to commit SHAs
- [ ] A link checker
- [ ] Topic pages (`ui`, `tools`…) like the `demo` one

---

<div align="center"><sub>Made with care by Marc Llobet in Barcelona</sub></div>
