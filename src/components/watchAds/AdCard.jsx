import { memo } from 'react'
import PropTypes from 'prop-types'
import { Check, Clock3 } from 'lucide-react'
import { coin } from '../../assets/index.js'
import { VE_LABEL } from '../../utils/constants.js'
import WatchButton from './WatchButton.jsx'
import styles from './AdCard.module.css'

const statusLabels = {
  available: 'Available',
  watching: 'Watching',
  completed: 'Completed',
  disabled: 'Disabled',
}

/** Presents an advertisement with its details, reward, status, and action. */
function AdCard({ ad, onWatch }) {
  const isAvailable = ad.status === 'available'
  const isDimmed = ad.status === 'completed' || ad.status === 'disabled'

  return (
    <article
      aria-label={`${ad.title}, ${statusLabels[ad.status]}`}
      className={`${styles.card} ${isAvailable ? styles.interactive : ''} ${isDimmed ? styles.dimmed : ''}`}
    >
      {ad.limitedTime && <span className={styles.limitedRibbon}>Limited Time Bonus!</span>}
      <div className={styles.adDetails}>
        <div className={`${styles.thumbnail} ${styles[`theme_${ad.theme}`]}`}>
          {ad.sponsored && <span className={styles.sponsored}>Sponsored</span>}
          <img
            alt={ad.imageAlt}
            className={styles.productImage}
            height={ad.imageHeight}
            loading="lazy"
            src={ad.image}
            width={ad.imageWidth}
          />
          <span aria-hidden="true" className={styles.thumbnailGlow} />
        </div>
        <div className={styles.copy}>
          <h3 className={styles.title}>{ad.title}</h3>
          <p className={styles.tagline}>{ad.tagline}</p>
          <div className={styles.duration}>
            <Clock3 aria-hidden="true" size={13} />
            <span>{ad.duration} sec</span>
          </div>
        </div>
      </div>
      <div className={styles.metaRow}>
        <span className={styles.rewardBadge}>
          <img alt="" className={styles.rewardCoin} height="18" loading="lazy" src={coin} width="18" />
          +{ad.reward} {VE_LABEL}
        </span>
        <span className={`${styles.status} ${styles[`status_${ad.status}`]}`}>
          {ad.status === 'completed' && <Check aria-hidden="true" size={12} />}
          {ad.status !== 'completed' && <span aria-hidden="true" className={styles.statusDot} />}
          {statusLabels[ad.status]}
        </span>
      </div>
      {ad.status === 'completed' && <span className={styles.earnedNote}>Reward earned</span>}
      <WatchButton
        label="Watch Advertisement"
        onClick={() => onWatch(ad.instanceId)}
        status={ad.status}
      />
    </article>
  )
}

AdCard.propTypes = {
  ad: PropTypes.shape({
    id: PropTypes.string.isRequired,
    instanceId: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    tagline: PropTypes.string.isRequired,
    duration: PropTypes.number.isRequired,
    reward: PropTypes.number.isRequired,
    status: PropTypes.oneOf(['available', 'watching', 'completed', 'disabled']).isRequired,
    sponsored: PropTypes.bool.isRequired,
    limitedTime: PropTypes.bool.isRequired,
    theme: PropTypes.oneOf(['purple', 'green', 'orange', 'blue', 'teal', 'violet']).isRequired,
    image: PropTypes.string.isRequired,
    imageAlt: PropTypes.string.isRequired,
    imageWidth: PropTypes.number.isRequired,
    imageHeight: PropTypes.number.isRequired,
  }).isRequired,
  onWatch: PropTypes.func.isRequired,
}

export default memo(AdCard)
