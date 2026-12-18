# Avni Goel ✦ Portfolio

> **An ambitious nerdy girl** — B.Tech CSE–AI student, developer, and writer.
> The engineering side leads this site; **Karutoki** is the creative writing wing that lives alongside it.

A burgundy-and-cream, doodle-filled multi-page portfolio built with plain HTML, CSS and JavaScript — no build step, no framework, no dependencies. Dark by default, light on toggle, handmade-feeling everywhere.

**GitHub:** [@avni-karutoki](https://github.com/avni-karutoki) · **Writing:** [Karutoki Blogs](https://karutoki-blogs.vercel.app/) · **Email:** goelavni01@gmail.com

---

## Pages

| Page | What's inside |
| --- | --- |
| **Home** (`index.html`) | Hero with shine-on-cursor name, social icon row, "Pick a door" page cards, draggable project shelf, GitHub contribution grid, experience snapshot, scrolling toolkit preview, big contact CTA |
| **About** (`about.html`) | About Avni, the ziddi.pro-inspired story timeline, what I do, process, and the full toolkit |
| **Projects** (`projects.html`) | Auto-playing project slideshow (arrows, dots, swipe, progress bar) + the full project grid |
| **Experience** (`experience.html`) | Education, roles, hackathons, and a proof-of-work panel |
| **Writing** (`writing.html`) | Tabbed page — **The Engineer Writes** (Medium: B.Tech/AI notes) ⇄ **Karutoki** (poems, blogs & midnight talks) |
| **Contact** (`contact.html`) | Email form and every social/profile link |
| **Résumé** (`resume.html`) | Minimal mohitx.in-style page: short description + embedded Drive PDF |

## Highlights

- **Two themes** — burgundy wine + cream (dark) flips to blush paper + burgundy ink (light); doodles, photo and icons follow automatically. Remembered between visits.
- **Animated page transitions** — a triple-panel burgundy wipe sweeps across on every page change, with per-page active nav states.
- **Sparkle-star cursor** — a rotating ✦ cursor with a fading sparkle trail; it becomes a labelled pill (**Drag** on the shelf, **View ↗** on cards, **Type** in fields). Native cursor returns on touch devices and with reduced-motion.
- **Click sounds** — soft Web Audio ticks on interactions (no audio files), on by default, with a speaker toggle beside the theme switch.
- **Draggable project shelf** on the homepage — grab and throw it sideways, hijack-style, with arrows and a progress trail.
- **GitHub grid that updates itself** — your real contribution heatmap (338 contributions in the last year at last count), regenerated daily by a GitHub Action.
- **Tabbed writing page** — recruiter-facing Medium engineering writing in one tab, Karutoki's creative work in the other.
- Hand-drawn SVG doodle system, illustrated details, scroll reveals, 3D card tilt, magnetic buttons, a typing line, count-up stats — and `prefers-reduced-motion` support throughout.

## Tech

- **HTML5 · CSS3 · Vanilla JavaScript** — zero dependencies, zero build step
- Fonts: Cormorant Garamond (display serif), Space Grotesk (sans), Caveat (script), Chewy (bubble KB icon)
- Artwork: inline SVG doodle sprite + `assets/avni-goel.jpg` photo + `assets/favicon.svg`
- Automation: Python script + GitHub Actions (daily grid updates)

## Project structure

```
.
├── index.html            # Home
├── about.html            # About + story + toolkit
├── projects.html         # Slideshow + project grid
├── experience.html       # Experience + hackathons
├── writing.html          # Engineer Writes ⇄ Karutoki tabs
├── contact.html          # Contact form + socials
├── resume.html           # Minimal résumé page (Drive PDF)
├── styles.css            # Design tokens, themes, components, animations
├── script.js             # Interactions (transitions, cursor, slideshow, tabs…)
├── assets/
│   ├── avni-goel.jpg     # Hero photo
│   └── favicon.svg       # Hand-drawn "A" monogram favicon
├── scripts/
│   └── update_github_grid.py   # Regenerates the GitHub grid
└── .github/workflows/
    └── update-github-grid.yml  # Daily auto-update (02:23 UTC)
```

## Run locally

```bash
git clone https://github.com/avni-karutoki/truly-mine.git
cd truly-mine

# Python (recommended)
python -m http.server 8080

# …or Node
npx serve .
```

Then open **http://localhost:8080** and keep the terminal running while you browse (Ctrl+C to stop). Opening `index.html` directly also works, but a local server is better for testing page transitions and links.

## Deploy

No build step — deploy the repo root as-is:

- **Vercel / Netlify / Cloudflare Pages:** import the repo (or drag-drop the folder). Build command: *none*. Output directory: `.`
- **GitHub Pages:** Settings → Pages → deploy from the `main` branch root.

## Make it yours

- **Photo** — replace `assets/avni-goel.jpg`. The hero arch-crops it via `.avatar-photo` in `styles.css` (`object-position` controls the visible crop).
- **Favicon** — edit `assets/favicon.svg` (currently a hand-drawn stroke "A" with a pink sparkle on burgundy).
- **Colours** — edit the variables at the top of `styles.css`. `:root` is the dark theme (wine/cream/pink); `html[data-theme="light"]` flips to blush paper with burgundy ink. Everything — doodles, icons, the photo frame — follows these tokens.
- **Content lives in the HTML** — each page's copy is in its own `.html` file. Projects appear twice by design: the slideshow + grid on `projects.html`, and the draggable shelf on `index.html`.
- **Résumé PDF** — paste your Google Drive link into `resume.html`: set the `#drivePdf` href, and replace the `.drive-frame` placeholder with `<iframe src="https://drive.google.com/file/d/YOUR_ID/preview">`.
- **GitHub grid** — run `python scripts/update_github_grid.py` any time to refresh it manually. On GitHub, the scheduled workflow does this daily and commits only when the grid changes.
- **Writing links** — Medium (`@goelavni01`), Substack (`@karutoki`) and the Karutoki blog URLs are plain anchors in `writing.html` and the hero social row.
- **Socials** — hero icon row (X · LinkedIn · GitHub · Codolio · Medium · Substack · KB · Email) plus the Contact page list. The contact form opens the visitor's mail app — no backend needed.

## Interactions included

- Burgundy triple-panel page-wipe transitions + per-page active nav
- Sparkle-star cursor with labels and trail; magnetic buttons; 3D card tilt
- Project slideshow (autoplay, arrows, dots, swipe, progress) and drag-to-scroll shelf
- Writing tabs (Engineering ⇄ Karutoki) with keyboard support and memory
- Shine-follow effect on the giant AVNI GOEL hero title
- Scroll reveals, hero doodle parallax, typing line, count-up stats, scroll progress bar
- Soft click sounds with a remembered mute toggle
- Daily self-updating GitHub contribution grid
- Fully responsive, accessible focus states, `prefers-reduced-motion` respected

---

*Made with curiosity & too much coffee.* ✦
© 2026 Avni Goel
