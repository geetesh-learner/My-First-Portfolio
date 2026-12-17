# Geetesh — Personal Portfolio

Minimalist personal portfolio for **Geetesh**, a first-year B.Tech student in Computer Science at Newton School of Technology (NST), in partnership with Rishihood University, Sonipat, Haryana, India.

Built with plain HTML5, modular CSS3, and Vanilla ES6+ JavaScript — zero build step, ready for GitHub + Vercel.

## Structure

```text
Portfolio/
├── index.html            # Single-page dossier layout (Prologue, Act I–IV, Footer)
├── vercel.json           # Security headers and static caching rules
├── .gitignore            # Excludes .DS_Store and local-only assets/audio/
├── assets/
│   ├── hallway-dusk.jpg  # Dark (Dusk) mode hallway backdrop
│   ├── hallway-day.jpg   # Light (Day / OAA) mode hallway backdrop
│   └── audio/            # Optional local audio (gitignored by default)
├── css/
│   ├── design-tokens.css # Dusk & Day tokens
│   ├── base.css          # Reset, fixed bg stage, blueprint grid, chamfer shells
│   ├── layout.css        # Nav bar, Hero, About, Focus, Project, Footer
│   ├── evaluation.css    # Structured Peer Evaluation form & receipt
│   └── motion.css        # GPU-only reveals, view transitions, breakpoints
└── js/
    ├── app.js            # Native scroll progress, parallax, spy, reveals, menu
    ├── theme.js          # Dusk <-> Day radial-ripple toggle + localStorage
    ├── audio.js          # Fade in/out audio toggle (hides cleanly if missing)
    ├── project.js        # Clickable 3-node Local AI Chat flow inspector
    └── evaluation.js     # Structured non-text feedback + local receipt & copy
```

## Local Preview

```bash
python3 -m http.server 3456
```

Open `http://localhost:3456`.

## Audio Note

`assets/audio/` is listed in `.gitignore` by default so unlicensed/OST files are not pushed to a public GitHub repository or Vercel deployment. On a deploy without that file, the audio button hides automatically.

## Deploy to Vercel

Push to GitHub, import the repository in [vercel.com/new](https://vercel.com/new), keep Framework Preset as **Other** and Root Directory as `./`, then deploy.

Last content validation: `02-11-2026`.
