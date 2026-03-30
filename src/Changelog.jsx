import { useState, useEffect, useRef } from 'react'
import styles from './Changelog.module.css'

const GITHUB_OWNER = 'lukepekala1-afk'
const GITHUB_REPO  = 'markflow'
const RELEASES_URL = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases`

function formatReleaseDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('en-GB', {
      day: 'numeric', month: 'short', year: 'numeric',
    })
  } catch { return iso.slice(0, 10) }
}

function parseReleaseBody(body) {
  if (!body || !body.trim()) return []
  return body
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0)
    .map(l => l.replace(/^[-*+]\s+/, '').replace(/^\d+\.\s+/, ''))
    .map(l => l.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*(.+?)\*/g, '$1'))
    .filter(l => l.length > 0)
}

export default function Changelog({ isOpen, onClose }) {
  const [releases, setReleases] = useState(null) // null = not loaded, [] = empty, [...] = loaded
  const [error, setError]       = useState(false)
  const [loaded, setLoaded]     = useState(false)
  const panelRef = useRef(null)

  // Fetch releases once when panel first opens
  useEffect(() => {
    if (!isOpen || loaded) return
    setLoaded(true)

    const CACHE_KEY = 'mf-releases-cache'
    try {
      const cached = sessionStorage.getItem(CACHE_KEY)
      if (cached) { setReleases(JSON.parse(cached)); return }
    } catch { /* ignore */ }

    fetch(RELEASES_URL, { headers: { Accept: 'application/vnd.github+json' } })
      .then(res => {
        if (!res.ok) throw new Error(`GitHub API ${res.status}`)
        return res.json()
      })
      .then(data => {
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(data)) } catch { /* ignore */ }
        setReleases(data)
      })
      .catch(() => {
        setError(true)
        setReleases([])
      })
  }, [isOpen, loaded])

  // Scroll into view when opened
  useEffect(() => {
    if (isOpen && panelRef.current) {
      panelRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [isOpen])

  return (
    /* Matches ReadScore .changelog-panel exactly */
    <aside
      ref={panelRef}
      className={`${styles.changelogPanel} ${isOpen ? styles.open : ''}`}
      aria-label="Version history"
      hidden={!isOpen || undefined}
    >
      <div className={styles.changelogInner}>
        <div className={styles.changelogHeader}>
          <span className={styles.changelogTitle}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.3"/>
              <line x1="7" y1="4" x2="7" y2="7.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
              <circle cx="7" cy="9.5" r="0.6" fill="currentColor"/>
            </svg>
            Version history
          </span>
          <a
            className={styles.changelogGhLink}
            href={`https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases`}
            target="_blank"
            rel="noopener noreferrer"
          >
            View on GitHub
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
              <path d="M2 8L8 2M8 2H4M8 2V6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </a>
        </div>

        <div className={styles.changelogContent}>
          {/* Loading */}
          {releases === null && !error && (
            <div className={styles.changelogLoading}>
              <span className={styles.changelogSpinner} aria-hidden="true" />
              Loading releases…
            </div>
          )}

          {/* Error */}
          {error && (
            <div className={styles.changelogError}>
              Could not load releases —{' '}
              <a
                href={`https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'inherit', textUnderlineOffset: '2px' }}
              >
                view on GitHub
              </a>.
            </div>
          )}

          {/* Empty */}
          {releases !== null && !error && releases.length === 0 && (
            <div className={styles.changelogEmpty}>No releases published yet.</div>
          )}

          {/* Releases */}
          {releases !== null && releases.length > 0 && releases.map((release, index) => {
            const version = release.tag_name || release.name || 'Untitled'
            const date    = formatReleaseDate(release.published_at || release.created_at)
            const items   = parseReleaseBody(release.body)

            return (
              <div key={release.id} className={styles.changelogRelease}>
                <div className={styles.changelogReleaseHeader}>
                  <span className={styles.changelogVersion}>{version}</span>
                  <span className={styles.changelogDate}>{date}</span>
                  {index === 0 && (
                    <span className={styles.changelogLatestBadge}>Latest</span>
                  )}
                </div>
                <ul className={styles.changelogItems}>
                  {items.length > 0
                    ? items.map((item, i) => (
                        <li key={i} className={styles.changelogItem}>{item}</li>
                      ))
                    : <li className={styles.changelogItem}>See GitHub for full details.</li>
                  }
                </ul>
              </div>
            )
          })}
        </div>
      </div>
    </aside>
  )
}
