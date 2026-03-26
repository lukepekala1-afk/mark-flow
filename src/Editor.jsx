import { useRef, useCallback } from 'react'
import styles from './Editor.module.css'

export default function Editor({ markdown, onChange }) {
  const textareaRef = useRef(null)

  const handleKeyDown = useCallback((e) => {
    // Tab key inserts spaces instead of blurring
    if (e.key === 'Tab') {
      e.preventDefault()
      const start = e.target.selectionStart
      const end = e.target.selectionEnd
      const newVal = markdown.substring(0, start) + '  ' + markdown.substring(end)
      onChange(newVal)
      // Restore cursor position after state update
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + 2
          textareaRef.current.selectionEnd = start + 2
        }
      })
    }

    // Ctrl/Cmd + B = bold
    if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
      e.preventDefault()
      wrapSelection('**', '**')
    }

    // Ctrl/Cmd + I = italic
    if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
      e.preventDefault()
      wrapSelection('*', '*')
    }

    // Ctrl/Cmd + K = link
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault()
      wrapSelection('[', '](url)')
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
    <div className={styles.pane}>
      <div className={styles.paneHeader}>
        <span className={styles.paneLabel}>
          <span className={styles.dot} />
          Markdown
        </span>
        <span className={styles.hints}>
          <kbd>⌘B</kbd> bold
          <kbd>⌘I</kbd> italic
          <kbd>⌘K</kbd> link
          <kbd>Tab</kbd> indent
        </span>
      </div>
      <textarea
        ref={textareaRef}
        className={styles.textarea}
        value={markdown}
        onChange={e => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        placeholder="Start writing Markdown..."
      />
    </div>
  )
}
