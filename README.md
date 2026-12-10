# Portfolio — Lu'luil Maknun (Decul)

Personal portfolio website: https://luluilm.github.io/portfolio/

Static site (HTML, CSS, vanilla JavaScript) hosted on GitHub Pages. No build step.

- `index.html` — content (about, experience, projects, certifications, skills, contact)
- `style.css` — light/dark theme, responsive layout
- `script.js` — theme toggle, mobile menu, project filters, scroll reveal, typing effect
- `games.js` — Playground: Tic-Tac-Toe, Sudoku and Memory Match
- `assets/` — logo, project thumbnails (WebP), CV PDFs, Open Graph image

Run locally:

```bash
python -m http.server 8000
```

## Playground

`games.js` adds a small Playground section with three games written from scratch:

- **Tic-Tac-Toe** — vs an unbeatable minimax AI, an easy AI, or 2 players on one device.
- **Sudoku** — puzzles generated in the browser (easy / medium / hard) with a guaranteed unique solution, timer, check and hint.
- **Memory Match** — flip cards to find pairs of skill icons (12 / 16 / 24 cards), with moves, timer and best score saved locally.

**Cache busting:** `index.html` loads `style.css`, `script.js` and `games.js` with a `?v=N` query. Bump `N` whenever one of those files changes, so visitors don't get a stale cached copy.
