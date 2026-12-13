# Design handoff: Prabal Gupta portfolio

Exported from the Claude Design canvas. Each `.dc.html` file is one artboard written in the Design Component format (`<x-dc>` markup with inline styles). These files are the **reference for the layout and the source of truth for all copy**. Rebuild them as plain HTML; don't ship them as-is.

| File | Page |
|---|---|
| Main.dc.html | Home page (light). The `theme` prop switches it to dark. |
| Dark.dc.html | Home page in dark theme (imports Main) |
| Mobile.dc.html | Home page at 390px width (imports Main) |
| CaseStudy.dc.html | Case study: voice-bot lead qualification |
| StudyAbroad.dc.html | Case study: Study Abroad app |
| Reviews.dc.html | Case study: Collegedunia reviews |
| AIContent.dc.html | Case study: AI content scraper & writer |

- Colours, fonts and spacing come from the design system, as CSS variables in `../css/tokens.css` (`var(--surface-100)` and so on). Component classes (`pf-…`) are in `../css/components.css`.
- `data-picture-slot` elements are image placeholders, waiting for real files.
- `[ADD …]` marks content still to be supplied. Keep it visible.
