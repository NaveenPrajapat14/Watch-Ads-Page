import styles from './AdSkeleton.module.css'

/** Provides an animated loading placeholder sized like an advertisement card. */
function AdSkeleton() {
  return (
    <article aria-hidden="true" className={styles.card}>
      <div className={styles.details}>
        <div className={`${styles.block} ${styles.thumbnail}`} />
        <div className={styles.copy}>
          <div className={`${styles.block} ${styles.title}`} />
          <div className={`${styles.block} ${styles.line}`} />
          <div className={`${styles.block} ${styles.shortLine}`} />
        </div>
      </div>
      <div className={styles.meta}>
        <div className={`${styles.block} ${styles.badge}`} />
        <div className={`${styles.block} ${styles.status}`} />
      </div>
      <div className={`${styles.block} ${styles.button}`} />
    </article>
  )
}

export default AdSkeleton
