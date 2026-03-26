import { useState, useEffect, useCallback } from 'react'
import Toolbar from './Toolbar.jsx'
import Editor from './Editor.jsx'
import Preview from './Preview.jsx'
import Outline from './Outline.jsx'
import styles from './App.module.css'

const DEFAULT_MARKDOWN = `# Welcome to MarkFlow ✦

A **split-pane Markdown editor** built for documentation writers.

## Getting Started

Write your Markdown on the left — the preview updates live on the right.

### Features

- 📄 **Live preview** — renders as you type
- 🗂 **Document outline** — auto-generated from your headings
- 💾 **Autosave** — your work is saved automatically to localStorage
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

Unordered list:
- Item one
- Item two
  - Nested item
  - Another nested

Ordered list:
1. First step
2. Second step
3. Third step

### Links & Images

[Visit MarkFlow on GitHub](#)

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

Start writing your own document to see the outline update in real time →
`

export default function App() {
  const [markdown, setMarkdown] = useState(() => {
    return localStorage.getItem('markflow-content') || DEFAULT_MARKDOWN
  })
  const [outline, setOutline] = useState([])
  const [isDark, setIsDark] = useState(true)
  const [showOutline, setShowOutline] = useState(true)
  const [activeHeadingId, setActiveHeadingId] = useState(null)

  // Autosave
  useEffect(() => {
    localStorage.setItem('markflow-content', markdown)
  }, [markdown])

  const handleOutlineUpdate = useCallback((items) => {
    setOutline(items)
  }, [])

  return (
    <div className={styles.app} data-theme={isDark ? 'dark' : 'light'}>
      <Toolbar
        markdown={markdown}
        isDark={isDark}
        onToggleDark={() => setIsDark(d => !d)}
        showOutline={showOutline}
        onToggleOutline={() => setShowOutline(s => !s)}
      />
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
    </div>
  )
}
