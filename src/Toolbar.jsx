import { useMemo } from 'react'
import { marked } from 'marked'
import jsPDF from 'jspdf'
import styles from './Toolbar.module.css'

function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length
}

function readingTime(words) {
  const mins = Math.ceil(words / 200)
  return mins === 1 ? '1 min read' : `${mins} min read`
}

function exportHTML(markdown) {
  const html = marked.parse(markdown)
  const full = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>MarkFlow Export</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, sans-serif; font-size: 16px; line-height: 1.8;
      color: #09090b; max-width: 740px; margin: 48px auto; padding: 0 24px; }
    h1,h2,h3,h4,h5,h6 { font-weight: 600; margin: 1.6em 0 0.5em; line-height: 1.2; }
    h1 { font-size: 2em; border-bottom: 1px solid #e4e4e7; padding-bottom: 0.3em; }
    h2 { font-size: 1.5em; border-bottom: 1px solid #e4e4e7; padding-bottom: 0.2em; }
    p { margin: 0.75em 0; }
    a { color: #09090b; }
    code { font-family: monospace; background: #f4f4f5; border: 1px solid #e4e4e7;
      padding: 0.1em 0.35em; border-radius: 4px; font-size: 0.875em; }
    pre { background: #f4f4f5; border: 1px solid #e4e4e7;
      padding: 1rem; overflow-x: auto; margin: 1em 0; border-radius: 6px; }
    pre code { background: none; border: none; padding: 0; }
    blockquote { border-left: 2px solid #e4e4e7; padding: 0.25rem 1rem;
      color: #71717a; margin: 1em 0; }
    table { width: 100%; border-collapse: collapse; margin: 1em 0; }
    th { background: #f4f4f5; padding: 0.5rem 0.75rem; border: 1px solid #e4e4e7; text-align: left; font-size: 0.75rem; text-transform: uppercase; }
    td { padding: 0.5rem 0.75rem; border: 1px solid #e4e4e7; }
    ul, ol { padding-left: 1.5em; margin: 0.75em 0; }
    hr { border: none; border-top: 1px solid #e4e4e7; margin: 2em 0; }
    img { max-width: 100%; }
  </style>
</head>
<body>${html}</body>
</html>`
  const blob = new Blob([full], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'markflow-export.html'
  a.click()
  URL.revokeObjectURL(url)
}

async function exportPDF() {
  const preview = document.getElementById('markflow-preview')
  if (!preview) return
  try {
    const { default: html2canvas } = await import('html2canvas')
    const canvas = await html2canvas(preview, { backgroundColor: '#ffffff', scale: 2, useCORS: true })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = pdf.internal.pageSize.getHeight()
    const imgHeight = pdfWidth * (canvas.height / canvas.width)
    let heightLeft = imgHeight
    let position = 0
    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight)
    heightLeft -= pdfHeight
    while (heightLeft > 0) {
      position = heightLeft - imgHeight
      pdf.addPage()
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight)
      heightLeft -= pdfHeight
    }
    pdf.save('markflow-export.pdf')
  } catch (err) {
    console.error('PDF export failed:', err)
    alert('PDF export failed. Check the console for details.')
  }
}

export default function Toolbar({ markdown, isDark, onToggleDark, showOutline, onToggleOutline, changelogOpen, onToggleChangelog }) {
  const words = useMemo(() => countWords(markdown), [markdown])
  const chars = useMemo(() => markdown.length, [markdown])
  const lines = useMemo(() => markdown.split('\n').length, [markdown])

  return (
    <>
      {/* ── HEADER — matches ReadScore .site-header exactly ── */}
      <header className={styles.siteHeader} role="banner">
        <div className={styles.headerInner}>

          {/* Brand */}
          <div className={styles.brand}>
            <svg className={styles.brandShield} width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path d="M16 3L4 8v8c0 6.627 5.152 11.95 12 13 6.848-1.05 12-6.373 12-13V8L16 3z"
                    className={styles.shieldBg} strokeWidth="1.5"/>
              <path d="M11 10h10M11 14h7M11 18h5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.7"/>
            </svg>
            <div className={styles.brandText}>
              <h1 className={styles.brandName}>MarkFlow</h1>
              <p className={styles.brandTagline}>Markdown Editor for Documentation Writers</p>
            </div>
          </div>

          {/* Header right */}
          <div className={styles.headerRight}>
            {/* Stats */}
            <div className={styles.statsGroup}>
              <span className={styles.statChip}>
                <span className={styles.statChipVal}>{words.toLocaleString()}</span>
                <span className={styles.statChipLabel}>words</span>
              </span>
              <span className={styles.statSep} aria-hidden="true" />
              <span className={styles.statChip}>
                <span className={styles.statChipVal}>{chars.toLocaleString()}</span>
                <span className={styles.statChipLabel}>chars</span>
              </span>
              <span className={styles.statSep} aria-hidden="true" />
              <span className={styles.statChip}>
                <span className={styles.statChipVal}>{lines}</span>
                <span className={styles.statChipLabel}>lines</span>
              </span>
              <span className={styles.statSep} aria-hidden="true" />
              <span className={styles.statChip}>
                <span className={styles.statChipVal}>{readingTime(words)}</span>
              </span>
            </div>

            <div className={styles.headerDivider} aria-hidden="true" />

            {/* Outline toggle */}
            <button
              className={`${styles.versionTag} ${showOutline ? styles.versionTagActive : ''}`}
              onClick={onToggleOutline}
              type="button"
              aria-pressed={showOutline}
            >
              Outline
            </button>

            {/* Version tag — toggles changelog, matches ReadScore #version-tag */}
            <button
              id="version-tag"
              className={`${styles.versionTag} ${changelogOpen ? styles.versionTagActive : ''}`}
              type="button"
              aria-controls="changelog-panel"
              aria-expanded={changelogOpen}
              onClick={onToggleChangelog}
              title="What's new"
            >
              v1.0
            </button>

            {/* Theme toggle — matches ReadScore exactly */}
            <button
              id="theme-toggle"
              className={styles.btnIcon}
              type="button"
              aria-label="Toggle light/dark mode"
              onClick={onToggleDark}
            >
              {/* Moon icon */}
              <svg className="icon-moon" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"
                      stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span className="theme-toggle-label label-dark">Dark</span>
              {/* Sun icon */}
              <svg className="icon-sun" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.75"/>
                <line x1="12" y1="2"  x2="12" y2="4"  stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                <line x1="12" y1="20" x2="12" y2="22" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                <line x1="2"  y1="12" x2="4"  y2="12" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                <line x1="20" y1="12" x2="22" y2="12" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                <line x1="4.22"  y1="4.22"  x2="5.64"  y2="5.64"  stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                <line x1="4.22"  y1="19.78" x2="5.64"  y2="18.36" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                <line x1="18.36" y1="5.64"  x2="19.78" y2="4.22"  stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
              </svg>
              <span className="theme-toggle-label label-light">Light</span>
            </button>

            <div className={styles.headerDivider} aria-hidden="true" />

            {/* Export buttons */}
            <button className={styles.btn} onClick={() => exportHTML(markdown)} type="button">
              <ExportIcon />
              HTML
            </button>
            <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={exportPDF} type="button">
              <PdfIcon />
              PDF
            </button>
          </div>

        </div>
      </header>
    </>
  )
}

function ExportIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
      <polyline points="7 10 12 15 17 10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
    </svg>
  )
}

function PdfIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
      <polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}
