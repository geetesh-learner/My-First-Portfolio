# Geetesh — Professional Developer Portfolio

> **Target**: First-Year Undergraduate in Computer Science & Artificial Intelligence (CS & AI)  
> **Institution**: Newton School of Technology (NST), in partnership with Rishihood University, Sonipat, Haryana, India (Cohort 2026–2030)  
> **Trajectory**: Systems Engineering, Local AI Inference Pipelines, and GSoC 2027 Contributor  

---

## ⚡ Architectural Principles

- **Zero-Dependency Core**: Built with pure semantic HTML5, modular CSS3 custom tokens, and Vanilla ES6+ JavaScript modules.
- **Ultra-High Performance**: 100/100 Lighthouse baseline, instant first-contentful paint (FCP), zero JavaScript bundler bloat.
- **Tactile "Glide" UI**:
  - Sticky glass navigation dock with live status beacon.
  - Theme switcher with a **Radial Ripple Eclipse** transition powered by the modern View Transitions API.
  - Live command center terminal reflecting active development sprint.
  - Interactive **Architecture Flow Inspector** demonstrating the zero-telemetry local inference pipeline of the flagship Streamlit + Ollama + Gemma prototype.
  - Bespoke **Interactive Feedback Terminal** at the footer allowing visitors (recruiters, engineers, peers) to record structured feedback with instant local digital receipt generation.

---

## 📁 Repository Layout

```
Portfolio/
├── index.html              # Semantic single-page application structure
├── vercel.json             # Vercel edge deployment configuration with security headers
├── css/
│   ├── design-tokens.css   # Color palette (Obsidian & Electric Cyan), typography, spacing
│   ├── base.css            # HTML/body resets, reading progress bar, view transitions
│   ├── components.css      # Floating nav dock, terminal card, project cards, arsenal
│   ├── feedback.css        # Interactive feedback widget, stepped gauge, digital receipt
│   └── animations.css      # Keyframes, pulse beacons, responsive layout breakpoints
├── js/
│   ├── app.js              # Application entry point, scroll progress, navigation spy
│   ├── theme.js            # Dark/Light switcher with radial ripple eclipse animation
│   ├── interactions.js     # Architecture flow inspector and 1-click clipboard helpers
│   └── feedback-engine.js  # Reactive 1-10 rating, multi-select tags, receipt generator
└── README.md
```

---

## 🚀 Local Development

To run the site locally on your workstation:

```bash
# Option 1: Python 3 built-in static server
python3 -m http.server 3000

# Option 2: Node npx serve
npx serve .
```

Open `http://localhost:3000` in your browser.

---

## 🌐 Deploying to Vercel

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "feat: initial commit of high-performance portfolio with interactive feedback engine"
git branch -M main
git remote add origin https://github.com/geetesh-learner/<YOUR-REPO-NAME>.git
git push -u origin main
```

### Step 2: Deploy on Vercel
1. Go to [vercel.com/new](https://vercel.com/new).
2. Connect your GitHub account and import your portfolio repository.
3. Keep default settings (Framework Preset: **Other**, Root Directory: `./`).
4. Click **Deploy**.

---

## 📄 License & Attribution
Validated on **02-11-2026**. Built with pure web standards.
