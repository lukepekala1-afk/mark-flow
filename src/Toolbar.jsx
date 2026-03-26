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
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Georgia', serif; font-size: 16px; line-height: 1.8;
      color: #1a1a2e; max-width: 780px; margin: 48px auto; padding: 0 24px; }
    h1,h2,h3,h4,h5,h6 { font-family: 'Helvetica Neue', sans-serif; margin: 1.6em 0 0.5em; line-height: 1.2; }
    h1 { font-size: 2.2em; border-bottom: 2px solid #eee; padding-bottom: 0.3em; }
    h2 { font-size: 1.6em; border-bottom: 1px solid #eee; padding-bottom: 0.2em; }
    h3 { font-size: 1.3em; }
    p { margin: 0.8em 0; }
    a { color: #2563eb; }
    code { font-family: 'Fira Code', monospace; background: #f5f5f5;
      border: 1px solid #ddd; padding: 0.1em 0.35em; border-radius: 3px; font-size: 0.875em; }
    pre { background: #f8f8f8; border: 1px solid #ddd; border-left: 4px solid #2563eb;
      padding: 16px; overflow-x: auto; margin: 1em 0; border-radius: 4px; }
    pre code { background: none; border: none; padding: 0; }
    blockquote { border-left: 4px solid #ddd; padding: 8px 16px;
      background: #fafafa; margin: 1em 0; color: #555; }
    table { width: 100%; border-collapse: collapse; margin: 1em 0; }
    th { background: #f5f5f5; padding: 8px 12px; border: 1px solid #ddd; text-align: left; }
    td { padding: 8px 12px; border: 1px solid #ddd; }
    ul, ol { padding-left: 1.6em; margin: 0.8em 0; }
    hr { border: none; border-top: 1px solid #eee; margin: 2em 0; }
    img { max-width: 100%; }
  </style>
</head>
<body>
${html}
</body>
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
    const canvas = await html2canvas(preview, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
    })

    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = pdf.internal.pageSize.getHeight()
    const canvasRatio = canvas.height / canvas.width
    const imgHeight = pdfWidth * canvasRatio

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
    alert('PDF export requires html2canvas. Run: npm install html2canvas')
  }
}

export default function Toolbar({ markdown, isDark, onToggleDark, showOutline, onToggleOutline }) {
  const words = useMemo(() => countWords(markdown), [markdown])
  const chars = useMemo(() => markdown.length, [markdown])
  const lines = useMemo(() => markdown.split('\n').length, [markdown])

  return (
    <header className={styles.toolbar}>
      <div className={styles.brand}>
        <div className={styles.brandIcon}>M</div>
        <div>
          <div className={styles.brandName}>Mark<span className={styles.brandAccent}>Flow</span></div>
        </div>
      </div>

      <div className={styles.divider} />

      <button
        className={`${styles.btn} ${showOutline ? styles.btnActive : ''}`}
        onClick={onToggleOutline}
        title="Toggle Outline"
      >
        <OutlineIcon />
        <span>Outline</span>
      </button>

      <div className={styles.stats}>
        <span className={styles.stat}>
          <span className={styles.statVal}>{words.toLocaleString()}</span>
          <span className={styles.statLabel}>words</span>
        </span>
        <span className={styles.statDot} />
        <span className={styles.stat}>
          <span className={styles.statVal}>{chars.toLocaleString()}</span>
          <span className={styles.statLabel}>chars</span>
        </span>
        <span className={styles.statDot} />
        <span className={styles.stat}>
          <span className={styles.statVal}>{readingTime(words)}</span>
        </span>
        <span className={styles.statDot} />
        <span className={styles.stat}>
          <span className={styles.statVal}>{lines}</span>
          <span className={styles.statLabel}>lines</span>
        </span>
      </div>

      <div className={styles.right}>
        <button className={styles.btn} onClick={onToggleDark} title="Toggle theme">
          {isDark ? <SunIcon /> : <MoonIcon />}
        </button>
        <div className={styles.divider} />
        <button className={styles.btn} onClick={() => exportHTML(markdown)} title="Export HTML">
          <ExportIcon />
          <span>HTML</span>
        </button>
        <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={exportPDF} title="Export PDF">
          <PdfIcon />
          <span>PDF</span>
        </button>
      </div>
    </header>
  )
}

function OutlineIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <rect x="1" y="2" width="5" height="1.5" rx="0.5" fill="currentColor"/>
      <rect x="1" y="5.5" width="8" height="1.5" rx="0.5" fill="currentColor" opacity="0.6"/>
      <rect x="1" y="9" width="6" height="1.5" rx="0.5" fill="currentColor" opacity="0.6"/>
      <rect x="1" y="12" width="4" height="1.5" rx="0.5" fill="currentColor" opacity="0.4"/>
    </svg>
  )
}

function SunIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
      <circle cx="7.5" cy="7.5" r="2.5" fill="currentColor"/>
      <path d="M7.5 1v1.5M7.5 12.5V14M1 7.5h1.5M12.5 7.5H14M3.05 3.05l1.06 1.06M10.9 10.9l1.06 1.06M3.05 11.95l1.06-1.06M10.9 4.1l1.06-1.06" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M11.5 8.5A5.5 5.5 0 015.5 2.5a5.5 5.5 0 000 9 5.5 5.5 0 006-3z" fill="currentColor"/>
    </svg>
  )
}

function ExportIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
      <path d="M6.5 1v7M4 5.5l2.5 2.5 2.5-2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M2 9v2h9V9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function PdfIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
      <rect x="1" y="1" width="11" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
      <path d="M3.5 7.5h1.2c.6 0 1-.4 1-1s-.4-1-1-1H3.5v3.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/>
      <path d="M7 5h.8c.8 0 1.4.6 1.4 1.75S8.6 8.5 7.8 8.5H7V5z" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/>
    </svg>
  )
}
