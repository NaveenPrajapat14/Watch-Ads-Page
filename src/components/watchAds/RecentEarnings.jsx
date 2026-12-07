import { Link } from 'react-router-dom'
import TransactionItem from '../common/TransactionItem.jsx'
import { useEarnings } from '../../hooks/useEarnings.js'
import { ROUTES } from '../../utils/constants.js'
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
          {recentEarnings.map((transaction) => (
            <TransactionItem key={transaction.id} transaction={transaction} />
          ))}
        </ul>
      ) : (
        <p className={styles.emptyState}>No earnings yet. Watch an ad to get started.</p>
      )}
    </article>
  )
}

export default RecentEarnings
