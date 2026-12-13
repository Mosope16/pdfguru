# PDFGuru — Modern Online PDF Toolkit

A privacy-first, client-side PDF toolkit inspired by iLovePDF with 15+ tools. All processing happens in your browser — no uploads, no servers, no tracking.

## Features

- **Merge PDFs** — Combine multiple PDFs into one
- **Split PDF** — Extract pages or split by ranges
- **Rotate Pages** — Rotate individual pages or all at once
- **Organize Pages** — Reorder, delete, rotate pages visually
- **Delete Pages** — Remove unwanted pages
- **Extract Pages** — Save selected pages as new PDF
- **Compress PDF** — Reduce file size (client-side)
- **JPG to PDF** — Convert images to PDF
- **PDF to JPG/PNG** — Export pages as images
- **Protect PDF** — Add password protection (stub — shows limitation)
- **Unlock PDF** — Remove password (stub — shows limitation)
- **Watermark** — Add text or image watermarks
- **Page Numbers** — Add page numbers with formatting options
- **Edit Metadata** — View and edit PDF properties
- **Sign PDF** — Add signature (stub)

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Astryx v0.7.19** — 174 accessible components (design system)
- **pdf-lib** — Client-side PDF manipulation
- **pdfjs-dist** — PDF rendering & preview
- **react-router-dom** — SPA routing
- **Taste Skill 2.5** — Professional frontend design standard (figma.com / x.ai level)

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linting
npm run lint

# Run Astryx doctor (check component usage)
npx astryx doctor --built dist
```

## Project Structure

```
pdfguru/
├── public/
│   └── assets/           # Taste skill assets (backgrounds, moments, components, etc.)
├── src/
│   ├── components/       # Shared components (Navigation, Footer, ToolPageLayout, FileUpload)
│   ├── hooks/            # Custom hooks (usePdfThumbnails)
│   ├── pages/            # Tool pages (Home, Merge, Split, Rotate, Organize, Delete, Extract, ...)
│   ├── utils/            # PDF utilities (PDFPageInfo, getPDFInfo, parsePageRanges)
│   ├── main.tsx          # App entry + routing
│   └── styles/
│       └── theme.css     # Custom theme (mint-pink-accounts palette)
├── index.html            # Taste skill HTML structure
├── vite.config.ts        # Vite config with asset copying
└── package.json
```

## Design System

This project uses **Taste Skill 2.5** as the primary frontend design standard:

- One section per screen (hero = 100svh)
- Equal left/right content edges
- Real photographs & icons (never drawn placeholders)
- Hover micro-animations (lift 2px, zoom 1.02-1.03, button press)
- Shader effects only for tech/software pages
- Professional typography & spacing tokens from system.css
- Dealt moments: liquid-hover, marquee-row

Run consistency checks:

```bash
# Check built page
node .taste-skill/scripts/consistency.mjs dist/index.html --widths 1440,1024,768,390 --page software --category "PDF Toolkit" --primary "Start Free"

# Check dev server (run dev server first)
node .taste-skill/scripts/consistency.mjs http://localhost:5173/ --widths 1440,1024,768,390 --page software --category "PDF Toolkit" --primary "Start Free"
```

## Privacy

All PDF processing runs entirely in your browser using `pdf-lib` and `pdfjs-dist`. No files are uploaded to any server. Your documents never leave your device.

## License

MIT — Free for personal and commercial use.