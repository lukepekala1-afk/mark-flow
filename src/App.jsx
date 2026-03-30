import { useState, useEffect, useCallback } from 'react'
import Toolbar from './Toolbar.jsx'
import Editor from './Editor.jsx'
import Preview from './Preview.jsx'
import Outline from './Outline.jsx'
import Changelog from './Changelog.jsx'
import styles from './App.module.css'
import footerStyles from './Footer.module.css'

const DEFAULT_MARKDOWN = `# Welcome to MarkFlow

A **split-pane Markdown editor** built for documentation writers.

## Getting Started

Write your Markdown on the left — the preview updates live on the right.

### Features

- 📄 **Live preview** — renders as you type
- 🗂 **Document outline** — auto-generated from your headings
- 💾 **Autosave** — your work is saved automatically
- 📤 **Export** — download as HTML or PDF

---

## Markdown Cheatsheet

### Text Formatting

You can write **bold**, *italic*, or \`inline code\` easily.

> Blockquotes look great for callouts and pull quotes.

### Code Blocks

\`\`\`javascript
function greet(name) {
  return \`Hello, \${name}!\`
}
\`\`\`

### Lists

- Item one
- Item two
  - Nested item

1. First step
2. Second step

### Tables

| Feature       | Status   | Notes               |
|---------------|----------|---------------------|
| Live preview  | ✅ Done  | Updates on keypress |
| Autosave      | ✅ Done  | localStorage        |
| HTML Export   | ✅ Done  | Full document       |
| PDF Export    | ✅ Done  | Via jsPDF           |

---

## About MarkFlow

Built with **React**, **Vite**, and **marked.js** as part of a 26-app developer portfolio challenge.
`

export default function App() {
  const [markdown, setMarkdown] = useState(() => {
    return localStorage.getItem('markflow-content') || DEFAULT_MARKDOWN
  })
  const [outline, setOutline]             = useState([])
  const [isDark, setIsDark]               = useState(() => {
    try {
      const saved = localStorage.getItem('mf-theme')
      if (saved === 'light') return false
      if (saved === 'dark')  return true
    } catch {}
    return true
  })
  const [showOutline, setShowOutline]     = useState(true)
  const [activeHeadingId, setActiveHeadingId] = useState(null)
  const [changelogOpen, setChangelogOpen] = useState(false)

  // Autosave content
  useEffect(() => {
    localStorage.setItem('markflow-content', markdown)
  }, [markdown])

  // Persist and apply theme to <html>
  useEffect(() => {
    localStorage.setItem('mf-theme', isDark ? 'dark' : 'light')
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const handleOutlineUpdate = useCallback((items) => {
    setOutline(items)
  }, [])

  const toggleChangelog = () => setChangelogOpen(o => !o)

  return (
    <div className={styles.app} data-theme={isDark ? 'dark' : 'light'}>

      {/* ── HEADER ── */}
      <Toolbar
        markdown={markdown}
        isDark={isDark}
        onToggleDark={() => setIsDark(d => !d)}
        showOutline={showOutline}
        onToggleOutline={() => setShowOutline(s => !s)}
        changelogOpen={changelogOpen}
        onToggleChangelog={toggleChangelog}
      />

      {/* ── WORKSPACE ── */}
      <div className={styles.workspace}>
        {showOutline && (
          <Outline
            items={outline}
            activeId={activeHeadingId}
            onClickItem={(id) => {
              setActiveHeadingId(id)
              const el = document.getElementById(id)
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }}
          />
        )}
        <Editor markdown={markdown} onChange={setMarkdown} />
        <Preview
          markdown={markdown}
          onOutlineUpdate={handleOutlineUpdate}
          onHeadingVisible={setActiveHeadingId}
        />
      </div>

      {/* ── CHANGELOG PANEL — sits between workspace and footer, matches ReadScore exactly ── */}
      <Changelog isOpen={changelogOpen} onClose={() => setChangelogOpen(false)} />

      {/* ── FOOTER — matches ReadScore .site-footer exactly ── */}
      <footer className={footerStyles.siteFooter} role="contentinfo">
        <div className={footerStyles.siteFooterInner}>
          <p>MarkFlow &mdash; Markdown editor for teams that care about documentation.</p>
          <button
            id="changelog-toggle"
            className={footerStyles.changelogToggleBtn}
            type="button"
            aria-expanded={changelogOpen}
            aria-controls="changelog-panel"
            onClick={toggleChangelog}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              aria-hidden="true"
              className={footerStyles.changelogToggleChevron}
              style={{ transform: changelogOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
            >
              <path d="M2 4.5L6 8.5L10 4.5" stroke="currentColor" strokeWidth="1.4"
                    strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            What's new
          </button>
        </div>
      </footer>

    </div>
  )
}
