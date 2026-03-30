import { useRef, useCallback, useMemo } from 'react'
import styles from './Editor.module.css'

function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length
}

export default function Editor({ markdown, onChange }) {
  const textareaRef = useRef(null)
  const wordCount = useMemo(() => countWords(markdown), [markdown])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const start = e.target.selectionStart
      const end = e.target.selectionEnd
      const newVal = markdown.substring(0, start) + '  ' + markdown.substring(end)
      onChange(newVal)
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + 2
          textareaRef.current.selectionEnd = start + 2
        }
      })
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
      e.preventDefault(); wrapSelection('**', '**')
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
      e.preventDefault(); wrapSelection('*', '*')
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault(); wrapSelection('[', '](url)')
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      document.getElementById('markflow-preview')?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [markdown, onChange])

  const wrapSelection = useCallback((before, after) => {
    const ta = textareaRef.current
    if (!ta) return
    const start = ta.selectionStart
    const end = ta.selectionEnd
    const selected = markdown.substring(start, end)
    const newVal = markdown.substring(0, start) + before + selected + after + markdown.substring(end)
    onChange(newVal)
    requestAnimationFrame(() => {
      ta.selectionStart = start + before.length
      ta.selectionEnd = end + before.length
      ta.focus()
    })
  }, [markdown, onChange])

  return (
    <section className={styles.pane} aria-labelledby="editor-heading">
      {/* Matches ReadScore .pane-header */}
      <div className={styles.paneHeader}>
        <h2 id="editor-heading" className={styles.paneTitle}>
          <span className={styles.paneStep}>01</span>
          Write your Markdown
        </h2>
        <div className={styles.charCounter} aria-live="polite">
          <span className={styles.charCountVal}>{wordCount.toLocaleString()}</span> words
        </div>
      </div>

      <textarea
        ref={textareaRef}
        className={styles.textarea}
        value={markdown}
        onChange={e => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        aria-label="Markdown text editor"
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        placeholder="Paste or type your Markdown here…"
      />

      {/* Matches ReadScore .input-actions */}
      <div className={styles.inputActions}>
        <button
          className={`${styles.btn} ${styles.btnGhost}`}
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear editor"
        >
          <ClearIcon />
          Clear
        </button>
        <span className={styles.dropHint} aria-hidden="true">⌘B bold · ⌘I italic · ⌘K link · Tab indent</span>
      </div>
    </section>
  )
}

function ClearIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true">
      <line x1="1" y1="1" x2="10" y2="10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="10" y1="1" x2="1" y2="10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  )
}
