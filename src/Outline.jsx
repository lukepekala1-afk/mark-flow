import styles from './Outline.module.css'

export default function Outline({ items, activeId, onClickItem }) {
  return (
    <aside className={styles.sidebar} aria-label="Document outline">
      {/* Matches ReadScore .pane-header */}
      <div className={styles.header}>
        <h2 className={styles.title}>
          <span className={styles.step}>§</span>
          Outline
        </h2>
        {items.length > 0 && (
          <span className={styles.count} aria-label={`${items.length} headings`}>
            {items.length}
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <div className={styles.empty}>
          <p>Add headings to see the outline here.</p>
          <p className={styles.emptyHint}># H1 · ## H2 · ### H3</p>
        </div>
      ) : (
        <nav className={styles.nav} aria-label="Heading navigation">
          {items.map(item => (
            <button
              key={item.id}
              className={`${styles.item} ${styles[`level${item.level}`]} ${activeId === item.id ? styles.active : ''}`}
              onClick={() => onClickItem(item.id)}
              title={item.text}
              type="button"
            >
              <span className={styles.marker} aria-hidden="true">
                {item.level === 1 ? '—' : item.level === 2 ? '–' : '·'}
              </span>
              <span className={styles.text}>{item.text}</span>
            </button>
          ))}
        </nav>
      )}
    </aside>
  )
}
