import { CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { coin } from '../../assets/index.js'
import { useEarnings } from '../../hooks/useEarnings.js'
import { ROUTES, VE_LABEL } from '../../utils/constants.js'
import { formatNumber } from '../../utils/formatters.js'
import styles from './RecentEarnings.module.css'

/** Lists the most recent VE rewards, including rewards earned this session. */
function RecentEarnings() {
  const { recentEarnings } = useEarnings()

  return (
    <article aria-labelledby="recent-earnings-title" className={styles.card}>
      <header className={styles.header}>
        <h2 className={styles.title} id="recent-earnings-title">Recent Earnings</h2>
        <Link className={styles.viewAll} to={ROUTES.history}>View all</Link>
      </header>

      {recentEarnings.length > 0 ? (
        <ul className={styles.earningsList}>
          {recentEarnings.map((earning, index) => (
            <li
              className={`${styles.earning} ${index === 0 ? styles.latest : ''}`}
              key={earning.id}
              title={`${earning.title}: +${formatNumber(earning.reward)} ${VE_LABEL}, ${earning.timeAgo}`}
            >
              <span aria-hidden="true" className={styles.checkIcon}>
                <CheckCircle2 size={17} />
              </span>
              <span className={styles.itemText}>
                <span className={styles.adTitle}>{earning.title}</span>
                <span className={styles.timeAgo}>{earning.timeAgo}</span>
              </span>
              <strong className={styles.reward}>
                <img alt="" height="18" loading="lazy" src={coin} width="18" />
                +{formatNumber(earning.reward)} {VE_LABEL}
              </strong>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.emptyState}>No earnings yet. Watch an ad to get started.</p>
      )}
    </article>
  )
}

export default RecentEarnings
