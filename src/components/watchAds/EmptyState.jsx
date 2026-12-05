import PropTypes from 'prop-types'
import { RefreshCw } from 'lucide-react'
import { coin, infoShield } from '../../assets/index.js'
import styles from './EmptyState.module.css'

/** Shows an informative empty state when ads are unavailable or completed. */
function EmptyState({ variant, onRefresh }) {
  const isAllWatched = variant === 'allWatched'
  const illustration = isAllWatched ? coin : infoShield

  return (
    <section
      aria-labelledby="ads-empty-title"
      className={`${styles.emptyState} ${isAllWatched ? styles.celebration : ''}`}
    >
      <span className={styles.illustrationCircle}>
        <img
          alt={isAllWatched ? 'VE coin' : 'Information shield'}
          className={styles.illustrationImage}
          height="48"
          loading="lazy"
          src={illustration}
          width="48"
        />
      </span>
      <h3 className={styles.title} id="ads-empty-title">
        {isAllWatched ? "You've watched every ad for now!" : 'No ads available right now'}
      </h3>
      <p className={styles.description}>
        {isAllWatched
          ? 'Great job! New ads will appear soon. Your VEs are safely added to your balance.'
          : 'New advertisements are added throughout the day. Check back soon to keep earning VEs.'}
      </p>
      <button className={styles.refreshButton} onClick={onRefresh} type="button">
        <RefreshCw aria-hidden="true" size={15} />
        Refresh
      </button>
    </section>
  )
}

EmptyState.propTypes = {
  variant: PropTypes.oneOf(['noAds', 'allWatched']).isRequired,
  onRefresh: PropTypes.func.isRequired,
}

export default EmptyState
