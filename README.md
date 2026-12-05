# Faisal Awad Isam — Portfolio

Personal portfolio for an ERP architect and telecommunications engineer, built with the Next.js App Router, TypeScript, Tailwind CSS v4 and Framer Motion, plus an interactive three.js noodle-bowl scene.

## Getting started

Requires Node.js 20.9 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open <http://localhost:3000>.

## Scripts

| Script              | What it does                                              |
| ------------------- | --------------------------------------------------------- |
| `npm run dev`       | Development server (Turbopack)                            |
| `npm run build`     | Production build                                          |
| `npm run start`     | Serve the production build                                |
| `npm run lint`      | ESLint (Next.js core-web-vitals + TypeScript rules)       |
| `npm run typecheck` | `tsc --noEmit`                                            |
| `npm run check`     | Lint, type-check and build — the same steps CI runs       |
| `npm run analyze`   | Next.js bundle analyzer (`next experimental-analyze`)     |

## Configuration

| Variable               | Purpose                                                                                                   |
| ---------------------- | --------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | Canonical production URL, e.g. `https://example.com`. Used for metadata, Open Graph, `sitemap.xml` and `robots.txt`. On Vercel it falls back to the project's production domain; locally to `http://localhost:3000`. |

## Editing content

All copy lives in typed data modules — no need to touch components:

- `src/data/profile.ts` — name, headline, contact details, résumé paths, hero stats, nav links
- `src/data/experience.ts` — roles and responsibilities
- `src/data/skills.ts` — skill categories (also drive the filter tabs)
- `src/data/education.ts` — degree and certification

To update the résumé, replace both `public/Faisal_Awad_Resume.pdf` (shown in the browser) and `public/Faisal_Awad_Resume.docx` (editable download). A PDF can be produced from the Word file with LibreOffice:

```bash
soffice --headless --convert-to pdf --outdir public public/Faisal_Awad_Resume.docx
```

## Project structure

```
src/
  app/                  layout, page, metadata routes (sitemap, robots, OG image, icons)
  components/
    sections/           one component per page section (server components by default)
    header/             contact dropdown + mobile menu (client)
    noodles/            three.js scene: recipes, scene builders, engine, React viewer, lazy loader
    background/         lazy WebGL smoke backdrop with CSS fallback
    ui/                 spotlight card, smoke shader
    seo/                JSON-LD structured data
  data/                 site content
  hooks/                clipboard, dismiss-on-outside-click, reduced-motion
  lib/                  site URL resolution, utils
  types/                shared content types
```

## Performance and accessibility notes

- Sections render on the server; only interactive pieces (header menus, skills filter, 3D viewer, glow cards) ship JavaScript.
- three.js is code-split and only downloaded when the 3D section approaches the viewport. Its render loop pauses when off-screen or when the tab is hidden, and phones/low-core devices get a lighter scene (no shadows, fewer segments, capped pixel ratio).
- The smoke shader mounts after the page is idle, renders at 30 fps, falls back to a CSS gradient without WebGL2, and pauses in background tabs.
- Framer Motion uses `LazyMotion` with asynchronously loaded features.
- `prefers-reduced-motion` is respected everywhere: Framer Motion skips transforms, the smoke renders a still frame, and the 3D scene starts paused without auto-rotation.
- The 3D viewer is keyboard-operable (focus it, then use the arrow keys and `+` / `-`), and the page has a skip link, visible focus rings, and accessible tabs, switches and menus.

## Deployment

Designed for Vercel (any Node host that runs `next start` also works). Set `NEXT_PUBLIC_SITE_URL` to the production domain. Security headers (CSP, frame denial, `nosniff`, referrer and permissions policies) are configured in `next.config.ts`.
