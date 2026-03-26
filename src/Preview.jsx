import { useEffect, useRef, useMemo } from 'react'
import { marked } from 'marked'
import styles from './Preview.module.css'

// Configure marked with heading IDs
const renderer = new marked.Renderer()
renderer.heading = function(text, level) {
  const slug = text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
  return `<h${level} id="heading-${slug}">${text}</h${level}>\n`
}

marked.setOptions({
  renderer,
  breaks: true,
  gfm: true,
})

export default function Preview({ markdown, onOutlineUpdate, onHeadingVisible }) {
  const containerRef = useRef(null)
  const observerRef = useRef(null)

  const html = useMemo(() => {
    try {
      return marked.parse(markdown)
    } catch {
      return '<p>Error rendering markdown.</p>'
    }
  }, [markdown])

  // Extract outline after render
  useEffect(() => {
    if (!containerRef.current) return
    const headings = containerRef.current.querySelectorAll('h1, h2, h3, h4, h5, h6')
    const items = Array.from(headings).map(el => ({
      id: el.id,
      text: el.textContent,
      level: parseInt(el.tagName[1]),
    }))
    onOutlineUpdate(items)
  }, [html, onOutlineUpdate])

  // Intersection observer for active heading tracking
  useEffect(() => {
    if (!containerRef.current) return
    if (observerRef.current) observerRef.current.disconnect()

    const headings = containerRef.current.querySelectorAll('h1, h2, h3, h4, h5, h6')
    if (!headings.length) return

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter(e => e.isIntersecting)
        if (visible.length > 0) {
          onHeadingVisible(visible[0].target.id)
        }
      },
      { rootMargin: '-10% 0px -70% 0px', threshold: 0 }
    )

    headings.forEach(h => observerRef.current.observe(h))
    return () => observerRef.current?.disconnect()
  }, [html, onHeadingVisible])

  return (
    <div className={styles.pane}>
      <div className={styles.paneHeader}>
        <span className={styles.paneLabel}>
          <span className={styles.liveDot} />
          Preview
        </span>
        <span className={styles.liveTag}>LIVE</span>
      </div>
      <div
        id="markflow-preview"
        className={styles.scroll}
        ref={containerRef}
      >
        <div
          className={`${styles.content} preview-content`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  )
}
