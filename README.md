# itzarrav.github.io

Freelance portfolio for **Arrav Pulkit** — cloud, AI and full-stack developer in Noida, India, open to selected projects.

The site is a static, zero-build project designed for GitHub Pages at
**https://itzarrav.github.io/**.

## Stack

- Semantic HTML, hand-written CSS and a small vanilla JavaScript file
- Self-hosted Geist and Geist Mono variable fonts (latin subsets)
- Real product screenshots and real technology logos stored locally
- No framework, no runtime dependencies, no analytics, no tracking

## Structure

```text
.
├── index.html                  # Single-page portfolio
├── styles.css                  # Design system + responsive layout
├── script.js                   # Menu, morphing pill nav, scroll spy, work carousel, copy actions, reveals
├── 404.html                    # Branded not-found page
├── favicon.svg                 # Site mark
├── robots.txt / sitemap.xml    # Crawler metadata
├── .nojekyll                   # Serve files as-is on GitHub Pages
└── assets/
    ├── fonts/                  # Geist + Geist Mono variable woff2
    ├── icons/                  # Real product/tool logos + icons-credits.json
    └── img/                    # Product screenshots, avatar, share card
```

## Preview locally

Any static file server works:

```powershell
# Python
python -m http.server 4173

# or Node
npx serve .
```

Then open `http://localhost:4173`.

Do not open `index.html` through `file://` when testing clipboard behaviour — browsers
only expose the Clipboard API in a secure context (`https://` or `localhost`).

## Deploy on GitHub Pages

This folder is intended to be the repository root of `ItzArrav/ItzArrav.github.io`.

1. Create the public repository `ItzArrav/ItzArrav.github.io`.
2. Push this folder to the `main` branch.
3. In **Settings → Pages**, set **Source** to *Deploy from a branch*, branch `main`,
   folder `/ (root)`.
4. The site publishes at **https://itzarrav.github.io/**.

No custom domain is configured yet. When one is added, update the canonical, Open Graph
and JSON-LD URLs in `index.html`, and add `CNAME`.

## Content notes

- All project facts come from the public `ItzArrav` GitHub repositories, the live TapLink product (`https://menu.taplink.in.net/`, private repository), the live Zentriq site and the author's resume (TapLink, Zentriq, Grim, Ashh-D, Portfolio Studio, LapCare, CV Agent, DataFlask, education and AWS training badges). Metrics such as "~12 MB tray idle target" (Grim) and "8–11 MB working set" (LapCare) are the figures documented by their own READMEs.
- The featured preview shows real product UI from TapLink, Zentriq and Grim. The Ashh-D, Portfolio Studio and CV Agent cards use labelled workflow diagrams, not fabricated screenshots.
- Contact is limited to email (`arravpulkit@gmail.com`) and GitHub (`@ItzArrav`).
- Icon sources are recorded in `assets/icons/icons-credits.json`.

## Motion & interactions

A morphing floating pill navbar with a gliding active indicator, eased anchor scrolling, architectural dashed dividers that draw in on scroll, hero masked reveal and subtle grid parallax, metric count-ups, an interactive Selected Work carousel (`TapLink` / `Zentriq` / `Ashh-D` / `Portfolio Studio`) with directional slides, damped 3D showcase tilt and inner `TapLink` and `Zentriq` view switchers, subtle warm pointer sheen on cards, 1-click copy buttons for email and `git clone` commands, scroll reveals, the TapLink and Zentriq pipeline pulses and Grim's waveform are hand-written CSS and vanilla JS. Everything respects `prefers-reduced-motion`, and all slides remain visible when JavaScript is unavailable.

## Editing

- Headline, sections and links: `index.html`
- Colours, spacing and type: `:root` tokens at the top of `styles.css`
- Interactions: `script.js`

When replacing screenshots, keep the same aspect ratios or update the `width` / `height`
attributes in `index.html` and the matching CSS aspect-ratio rules.
