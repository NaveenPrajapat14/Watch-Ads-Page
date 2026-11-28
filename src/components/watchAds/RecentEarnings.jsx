import { CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useEarnings } from '../../hooks/useEarnings.js'
import { VE_LABEL } from '../../utils/constants.js'
import { formatNumber } from '../../utils/formatters.js'
import styles from './RecentEarnings.module.css'

/** Lists the most recent VE rewards, including rewards earned this session. */
function RecentEarnings() {
  const { recentEarnings } = useEarnings()

  return (
    <article aria-labelledby="recent-earnings-title" className={styles.card}>
      <header className={styles.header}>
        <h2 className={styles.title} id="recent-earnings-title">Recent Earnings</h2>
        <Link className={styles.viewAll} to="/history">View all</Link>
      </header>

      {recentEarnings.length > 0 ? (
        <ul className={styles.earningsList}>
          {recentEarnings.map((earning) => (
            <li className={styles.earning} key={earning.id}>
              <span aria-hidden="true" className={styles.checkIcon}>
                <CheckCircle2 size={17} />
              </span>
              <span className={styles.itemText}>
                <span className={styles.adTitle}>{earning.title}</span>
                <span className={styles.timeAgo}>{earning.timeAgo}</span>
              </span>
              <strong className={styles.reward}>+{formatNumber(earning.reward)} {VE_LABEL}</strong>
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
