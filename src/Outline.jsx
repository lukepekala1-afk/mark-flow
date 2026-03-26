import styles from './Outline.module.css'

export default function Outline({ items, activeId, onClickItem }) {
  if (items.length === 0) {
    return (
      <aside className={styles.sidebar}>
        <div className={styles.header}>
          <span className={styles.title}>Outline</span>
        </div>
        <div className={styles.empty}>
          <p>Add headings to your document to see the outline here.</p>
          <p className={styles.hint}>Use # H1, ## H2, ### H3 …</p>
        </div>
      </aside>
    )
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <span className={styles.title}>Outline</span>
        <span className={styles.count}>{items.length}</span>
      </div>
      <nav className={styles.nav}>
        {items.map(item => (
          <button
            key={item.id}
            className={`${styles.item} ${styles[`level${item.level}`]} ${activeId === item.id ? styles.active : ''}`}
            onClick={() => onClickItem(item.id)}
            title={item.text}
          >
            <span className={styles.marker}>{item.level <= 2 ? '§' : '·'}</span>
            <span className={styles.text}>{item.text}</span>
          </button>
        ))}
      </nav>
    </aside>
  )
}
