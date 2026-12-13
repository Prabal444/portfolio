# Prabal Gupta: portfolio

My personal portfolio site: a home page plus four case studies, built from the design handoff in [`handoff/`](handoff/design/README.md).

- **GitHub Pages:** https://prabal444.github.io/portfolio/
- **Vercel:** see "Deploys" below

Plain HTML, CSS and vanilla JS. No framework and no build step.

```
index.html                  Home
case-studies/*.html         Voice bot, Study Abroad, Reviews, AI content
css/tokens.css              Design-system variables (light + dark), copied from handoff/
css/components.css          Design-system component classes (pf-…), copied from handoff/
css/site.css                Page layout; uses only the token variables
js/site.js                  Theme toggle, mobile menu, scroll fade-in
assets/                     Résumé PDF and images (see below)
handoff/                    Approved designs: the source of truth for layout and copy
```

## Run it locally

Any static file server works. From this folder:

```powershell
npx.cmd --yes serve .
```

Then open the URL it prints. (Opening `index.html` directly also works, apart from the theme being remembered.)

## Images and résumé

Each image slot shows a dashed placeholder until its file exists. Drop a `.webp` with the exact name into `assets/img/` and it appears on the next load:

| File | Where | Recommended size |
|---|---|---|
| `hero-photo.webp` | Home, headshot (circle) | 520 × 520 |
| `case-c-site.webp` | Home, Prepbytes card | 1600 × 700 |
| `proj-counsellor.webp` | Home, AI College Counsellor | 1200 × 600 |
| `proj-tutor.webp` | Home, AI Exam-Prep Tutor | 1200 × 600 |
| `case-e-ui.webp` | Reviews case study | 1600 × 800 |
| `app-screen-1.webp` | Study Abroad case study, phone 1 | 540 × 1140 |
| `app-screen-2.webp` | Study Abroad case study, phone 2 | 540 × 1140 |

The résumé lives at `assets/Prabal_Gupta_Resume.pdf`. Every "Download résumé" link points there.

## Deploys

Both update on every push to `main`.

- **GitHub Pages:** `.github/workflows/pages.yml` publishes the site (without `handoff/`). One-time setup: repo **Settings → Pages → Source: GitHub Actions**.
- **Vercel:** imported from this repo, using `vercel.json` (clean URLs, cache headers for `/css` and `/assets`). `.vercelignore` keeps `handoff/` out.

All links are relative, so the same files work at the domain root (Vercel) and under `/portfolio/` (GitHub Pages).

## Analytics

Each page has a commented-out GA4 snippet in `<head>`. Replace `G-XXXXXXXXXX` with the Measurement ID and uncomment it.
