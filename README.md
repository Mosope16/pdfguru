# PDFGuru — Modern Online PDF Toolkit

A privacy-first, client-side PDF toolkit inspired by iLovePDF with 15+ tools. All processing happens in your browser — no uploads, no servers, no tracking.

## Project Status

**Phase 1: Core Tools (Implemented)**
- ✅ Home page (Taste Skill 2.5 compliant)
- ✅ Merge PDFs
- ✅ Split PDF
- ✅ Rotate Pages
- ✅ Organize Pages (visual reorder with thumbnails)
- ✅ Delete Pages
- ✅ Extract Pages
- ✅ Shared components: Navigation (mega menu), Footer, ToolPageLayout, FileUpload
- ✅ PDF utilities: page thumbnails, page ranges, metadata extraction

**Phase 2: Remaining Tools (Planned)**
- ⏳ Compress PDF
- ⏳ JPG to PDF / PDF to JPG/PNG
- ⏳ Protect/Unlock PDF (pdf-lib limitation: shows warning)
- ⏳ Watermark
- ⏳ Page Numbers
- ⏳ Edit Metadata
- ⏳ Sign PDF

## Features

| Tool | Description | Status |
|------|-------------|--------|
| **Merge PDFs** | Combine multiple PDFs into one, reorder before merging | ✅ Done |
| **Split PDF** | Extract pages or split by ranges (e.g., "1-3,5,7-9") | ✅ Done |
| **Rotate Pages** | Rotate individual pages or all at once (90° increments) | ✅ Done |
| **Organize Pages** | Visual drag/reorder with thumbnails, delete, rotate | ✅ Done |
| **Delete Pages** | Remove unwanted pages by selection or range | ✅ Done |
| **Extract Pages** | Save selected pages as new PDF | ✅ Done |
| **Compress PDF** | Reduce file size (client-side optimization) | 🔄 Planned |
| **JPG to PDF** | Convert images to PDF with layout options | 🔄 Planned |
| **PDF to JPG/PNG** | Export pages as images at custom DPI | 🔄 Planned |
| **Protect PDF** | Add password encryption (stub — pdf-lib can't encrypt) | 🔄 Planned |
| **Unlock PDF** | Remove password (stub — pdf-lib can't decrypt) | 🔄 Planned |
| **Watermark** | Add text or image watermarks with opacity/position | 🔄 Planned |
| **Page Numbers** | Add page numbers with formatting (Roman, 1/2, etc.) | 🔄 Planned |
| **Edit Metadata** | View and edit PDF properties (title, author, keywords) | 🔄 Planned |
| **Sign PDF** | Add signature placeholder (stub) | 🔄 Planned |

## Tech Stack

- **React 19** + **TypeScript** + **Vite** (not Next.js — SPA with react-router-dom)
- **Astryx v0.7.19** — 174 accessible, themeable components (design system)
- **pdf-lib v1.17** — Client-side PDF creation/manipulation
- **pdfjs-dist v6.5** — PDF rendering, thumbnails, text extraction
- **react-router-dom v7** — Hash-based routing for GitHub Pages compatibility
- **Taste Skill 2.5** — Professional frontend design standard (figma.com / x.ai level)
- **@heroicons/react** + **lucide-react** — Real product icons

## Design Philosophy

This project adopts **Taste Skill 2.5** as the primary frontend design standard — the bar is figma.com and x.ai. Not "AI-made," not templated.

### Core Principles (from Taste Skill)

1. **One section per screen** — Hero = 100svh; each section exactly 1–2 screens at 1440×900
2. **Equal left/right content edges** — Every section has one `.wrap`; all text aligns to container edges
3. **Real photographs & icons** — Never drawn placeholders; real product UI at true size
4. **Hover micro-animations** — Cards lift 2px, photos zoom 1.02–1.03, buttons step/press
5. **Shader effects only for tech/software** — This is a software page, so one effect + 1–2 moments
6. **Professional typography** — System tokens (Instrument Sans / DM Mono), dealt pairings
7. **Dealt, never chosen** — Palette, layout, moments, nav/footer style all dealt via CLI

### Current Taste Skill Implementation

- **Page type**: `software` (SaaS/PDF toolkit)
- **Hero**: `centered-hero` (dealt)
- **Palette**: `mint-pink-accounts` (custom, via CSS variables)
- **Radius**: `soft`
- **Ground**: `sand` (CSS ground for software pages)
- **Buttons**: `tonal`
- **Motion**: enabled
- **Moments**: `liquid-hover` (hero), `marquee-row` (features)
- **Nav**: `nav-centre` (dealt)
- **Footer**: `footer-columns` (dealt)
- **Close**: `close-word` (dealt)
- **Rhythm**: `space` (dealt)
- **Mark**: `stack` (dealt)

Run consistency checks:

```bash
# Check built page
node .taste-skill/scripts/consistency.mjs dist/index.html --widths 1440,1024,768,390 --page software --category "PDF Toolkit" --primary "Start Free"

# Check dev server (run dev server first)
node .taste-skill/scripts/consistency.mjs http://localhost:5173/ --widths 1440,1024,768,390 --page software --category "PDF Toolkit" --primary "Start Free"
```

## Project Structure

```
pdfguru/
├── public/
│   └── assets/                    # Taste skill assets (copied from skill)
│       ├── backgrounds/           # CSS grounds (sand, sky, sage)
│       ├── components/            # fx-* creative components
│       ├── effects/               # Shader effects (caustics, prism, etc.)
│       ├── moments/               # liquid-hover, marquee-row, etc.
│       ├── objects/               # WebGL objects/prints
│       ├── scenes/                # Award-site scenes
│       ├── motion/                # Motion tokens
│       ├── ui/                    # UI fragments (cards, diagrams)
│       ├── system.css             # Design tokens (colors, spacing, type)
│       ├── system.js              # Runtime tokens/helpers
│       └── starter.html           # Reference HTML structure
├── src/
│   ├── components/
│   │   ├── Navigation.tsx         # TopNav + mega menu (4 categories)
│   │   ├── Footer.tsx             # Footer with columns
│   │   ├── ToolPageLayout.tsx     # Standard layout for all tools
│   │   └── FileUpload.tsx         # Drag-drop + file validation
│   ├── hooks/
│   │   └── usePdfThumbnails.ts    # PDF.js thumbnail generation
│   ├── pages/
│   │   ├── Home.tsx               # Landing page (Taste Skill compliant)
│   │   ├── Merge.tsx              # Merge tool
│   │   ├── Split.tsx              # Split tool
│   │   ├── Rotate.tsx             # Rotate tool
│   │   ├── Organize.tsx           # Organize tool (visual thumbnails)
│   │   ├── Delete.tsx             # Delete pages tool
│   │   └── Extract.tsx            # Extract pages tool
│   ├── utils/
│   │   ├── parsePageRanges.ts     # "1-3,5" → [1,2,3,5]
│   │   ├── formatPageRanges.ts    # [1,2,3,5] → "1-3,5"
│   │   ├── PDFPageInfo.ts         # Page metadata type
│   │   ├── PDFInfo.ts             # Document metadata type
│   │   └── getPDFInfo.ts          # Extract info via pdf-lib
│   ├── main.tsx                   # App entry + BrowserRouter + routes
│   └── styles/
│       └── theme.css              # Custom mint-pink-accounts theme
├── index.html                     # Taste skill HTML (data-type, metas, assets)
├── vite.config.ts                 # Vite + copyAssets plugin for public/assets
├── package.json
├── tsconfig.json
├── AGENTS.md                      # Project instructions for AI agents
├── GEMINI.md                      # Gemini instructions (references AGENTS.md)
└── .gitignore
```

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server (http://localhost:5173)
npm run dev

# Build for production (outputs to dist/)
npm run build

# Preview production build
npm run preview

# Run linting
npm run lint

# Run Astryx doctor (check component usage)
npx astryx doctor --built dist

# Export a page as standalone HTML (works offline)
npx astryx experimental export src/pages/Home.tsx
```

## Routing

All tool routes are under `/tools/` to match Navigation mega menu:

| Tool | Route |
|------|-------|
| Merge | `/tools/merge` |
| Split | `/tools/split` |
| Rotate | `/tools/rotate` |
| Organize | `/tools/organize` |
| Delete | `/tools/delete` |
| Extract | `/tools/extract` |
| Compress | `/tools/compress` |
| Convert | `/tools/convert` |
| Protect | `/tools/protect` |
| Unlock | `/tools/unlock` |
| Watermark | `/tools/watermark` |
| Page Numbers | `/tools/page-numbers` |
| Metadata | `/tools/metadata` |
| Sign | `/tools/sign` |

## Privacy & Security

**All PDF processing runs entirely in your browser** using `pdf-lib` and `pdfjs-dist`.

- No files are uploaded to any server
- No backend, no API, no tracking
- Your documents never leave your device
- Works offline after first load (service worker planned)

**Known Limitations:**
- `pdf-lib` cannot encrypt/decrypt PDFs — Protect/Unlock tools show a warning stub
- Large PDFs (>50MB) may hit browser memory limits
- PDF.js worker loads from CDN (can be self-hosted)

## Development Notes

### Astryx Workflow
```bash
# Search components
npx astryx search "button"

# Read component props before using
npx astryx component Button

# Read block/template examples
npx astryx template library

# Build page from template (once)
npx astryx build "landing page for PDF toolkit"

# Scaffold template (keeps frame/gap/padding)
npx astryx template centered-hero src/pages/Home.tsx

# Check built output
npx astryx doctor --built dist
```

### Taste Skill Commands
```bash
# Deal hero layout
node .taste-skill/assets/layout/deal.mjs --type software --has ui --history .taste-skill/layout-history.json

# Deal palette + type pairing
node .taste-skill/scripts/start.mjs deal --page software --trade "PDF toolkit" --history .taste-skill/history.json

# Generate CSS tokens
node .taste-skill/scripts/start.mjs css --page software --palette mint-pink-accounts --type geist --radius soft --history .taste-skill/history.json

# Pick moments
node .taste-skill/scripts/moments.mjs pick --page software --count 2 --fits section,statement --photo --history .taste-skill/history.json
```

### Self-Check (per AGENTS.md)
- No raw `<div>`/`<span>` — components handle all layout
- No imported `.css`/`@apply` — use component props or CSS variables
- No hardcoded `#hex`/`px` — use `var(--color-*)`, `var(--spacing-*)`, `var(--radius-*)`
- Theme changes go through `astryx theme add <slug>`, not page-level overrides

## License

MIT — Free for personal and commercial use.

---

*Built with Taste Skill 2.5 · Astryx v0.7.19 · React 19 · pdf-lib · pdfjs-dist*