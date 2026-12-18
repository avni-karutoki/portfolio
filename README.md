# Karutoki — Avni Goel's portfolio

A self-contained, burgundy-and-cream editorial portfolio for **Avni Goel** — B.Tech CSE–AI student, developer and writer. It centres the professional journey (About, Story, Projects, Experience, Résumé) with hand-drawn doodles, a dark/light theme and a ziddi.pro-inspired scroll timeline. **Karutoki** is presented separately as the writing side, with clean editorial links to [Karutoki Blogs](https://karutoki-blogs.vercel.app/) — no post previews or embedded site window.

**Live locally:** `http://localhost:8080` while the `python -m http.server 8080` terminal is running.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Home — hero, marquee and "Pick a door" page highlights |
| `about.html` | About Avni — story timeline, what I do, process and toolkit |
| `projects.html` | Selected projects |
| `experience.html` | Experience and proof of work |
| `writing.html` | Karutoki — the writing/creative side (link-only, no previews) |
| `contact.html` | Contact form and socials |
| `styles.css` | Design tokens, light/dark themes, layout, animation keyframes |
| `script.js` | Theme toggle, cursor, reveal, tilt, magnetic buttons, typing, counters, mailto form |
| `resume.html` | Standalone, print-ready A4 résumé — open it and use Print → Save as PDF |

No build step, no dependencies. Fonts load from Google Fonts; everything else is local.

## Run it

Just open `index.html` in a browser, or serve the folder:

```bash
# Python
python -m http.server 8080

# Node (npx)
npx serve .
```

Then visit `http://localhost:8080`.

## Deploy

- **Vercel / Netlify / Cloudflare Pages:** drag-drop this folder, or connect a GitHub repo. Build command: *none*. Output/publish directory: `.` (root).
- **GitHub Pages:** push these files to a repo and enable Pages from the `main` branch root.

## Make it yours

1. **Photo:** your real photo is `assets/avni-goel.jpg` (arch-cropped by `.avatar-photo` in `styles.css`). Replace that file with any image you like — the hero updates automatically. `object-position` controls which part stays visible.
2. **Favicon:** the stylised serif "A" monogram is `assets/favicon.svg`. Edit the colours or letterform there.
3. **Colours:** edit the variables at the top of `styles.css`.
   - `html[data-theme="dark"]`... actually the defaults in `:root` are the dark theme (wine background, cream text, pink accents).
   - `html[data-theme="light"]` flips it to blush-paper background with burgundy ink, and the pink becomes raspberry. Doodles, avatar gradients and the theme-toggle thumb all follow those variables automatically.
4. **Text:** all copy lives in `index.html`. Search for `Avni`, `Karutoki`, and the chapter headings in `#story`.
5. **Writing side:** `writing.html` is deliberately link-only editorial content. Change its copy and URLs if the blog address ever changes.
6. **Socials / email:** find `.socials` and `#contactForm`. Links include GitHub (`github.com/avni-karutoki`) and the new contact address `goelavni01@gmail.com`. The form opens the visitor's email app with a prefilled message — no backend needed.
7. **Positioning:** Avni's engineering/B.Tech journey leads the page; Karutoki is presented as a distinct writing + creative wing near the end, after the résumé.
8. **Timeline:** `#story` is the ziddi.pro-style chapter scroll. Rename the five `.tl-item` chapters to match your actual story.
9. **Projects:** the four cards in `#projects` include two live projects and two intentionally open slots. Replace the copy, stack tags and links with your real work — especially "Lab notes" and the "next slot".
10. **Experience:** `#experience` uses honest first-year roles. Add internships, clubs, hackathons and dates as they happen.
11. **Résumé:** edit `resume.html` (it has a `TODO` comment for school details, marks and dates). Then print it to PDF from the browser. The portfolio links to it from the nav and the `#resume` section.

## Interactions included

- Soft Web Audio click sounds on every click by default, with a small speaker button beside the theme switch to mute/unmute (remembered). No audio files. Browsers enable sound after the first interaction.
- Custom lerped cursor + magnetic buttons + 3D tilt on cards
- IntersectionObserver scroll reveals with staggered delays
- Hero doodle parallax on pointer move, scroll parallax on the title
- Rotating typed line, count-up stats, infinite marquee
- Sticky nav with active-section highlighting and scroll progress bar
- Mobile full-screen menu, accessible focus states, `prefers-reduced-motion` support
