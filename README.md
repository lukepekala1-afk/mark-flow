# ✦ MarkFlow

A split-pane Markdown editor built for documentation writers.

**App E · Phase 1 · Weeks 7–9**

---

## Features

- ✍️ **Live preview** — rendered HTML updates as you type
- 🗂 **Document outline** — auto-generated from headings, click to jump
- 💾 **Autosave** — content persists in localStorage automatically
- 📤 **Export HTML** — downloads a standalone, styled HTML file
- 📄 **Export PDF** — generates a PDF from the rendered preview
- ⌨️ **Keyboard shortcuts** — `⌘B` bold, `⌘I` italic, `⌘K` link, `Tab` indent

## Tech Stack

- **React 18** + **Vite**
- **marked.js** — Markdown parsing
- **jsPDF** + **html2canvas** — PDF export
- **CSS Modules** — scoped styling
- **localStorage** — autosave

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Run development server

```bash
npm run dev
```

Opens at **http://localhost:5173**

### 3. Build for production

```bash
npm run build
```

Output goes to `/dist` folder.

---

## Deploying to Vercel

1. Push your project to GitHub
2. Import repo in [vercel.com](https://vercel.com)
3. Set **Build Command** → `npm run build`
4. Set **Output Directory** → `dist`
5. Deploy ✓

---

## Project Structure

```
markflow/
├── public/
│   └── favicon.svg
├── src/
│   ├── main.jsx          ← React entry point
│   ├── index.css         ← Global styles + Markdown preview CSS
│   ├── App.jsx           ← Root component, state management
│   ├── App.module.css
│   ├── Toolbar.jsx       ← Stats bar + export buttons
│   ├── Toolbar.module.css
│   ├── Editor.jsx        ← Left pane textarea
│   ├── Editor.module.css
│   ├── Preview.jsx       ← Right pane rendered HTML
│   ├── Preview.module.css
│   ├── Outline.jsx       ← Sidebar heading navigator
│   └── Outline.module.css
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

## Portfolio Entry

> **MarkFlow | React · Vite · marked.js**
> "Split-pane Markdown editor with live preview, auto-generated document outline, word count, reading time, and HTML/PDF export. First React application — demonstrates component architecture, useState, and useEffect."
