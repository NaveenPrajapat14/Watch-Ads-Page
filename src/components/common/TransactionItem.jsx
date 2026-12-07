import PropTypes from 'prop-types'
import { CirclePlay, Flame, Gift } from 'lucide-react'
import { formatRelativeTime } from '../../utils/selectors.js'
import { formatNumber } from '../../utils/formatters.js'
import { VE_LABEL } from '../../utils/constants.js'
import styles from './TransactionItem.module.css'

const transactionTypes = {
  ad: { label: 'Ad', Icon: CirclePlay },
  bonus: { label: 'Bonus', Icon: Gift },
  streak: { label: 'Streak', Icon: Flame },
}

/** Renders a credited transaction with the shared VELOOP transaction layout. */
function TransactionItem({ transaction }) {
  const { label, Icon } = transactionTypes[transaction.type]
  const timeAgo = formatRelativeTime(transaction.timestamp)
  const statusLabel = transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)
  const statusClass = styles[`status_${transaction.status}`] || styles.statusDefault

  return (
    <li
      className={styles.item}
      title={`${transaction.title}: +${formatNumber(transaction.amount)} ${VE_LABEL}, ${timeAgo}`}
    >
      <span aria-hidden="true" className={`${styles.iconTile} ${styles[transaction.type]}`}>
        <Icon size={18} strokeWidth={2} />
      </span>
      <span className={styles.copy}>
        <strong className={styles.title}>{transaction.title}</strong>
        <span className={styles.details}>
          <span className={styles.typeLabel}>{label}</span>
          <span aria-hidden="true" className={styles.separator}>·</span>
          <time dateTime={transaction.timestamp}>{timeAgo}</time>
        </span>
      </span>
      <span className={styles.amountStatus}>
        <strong className={styles.amount}>+{formatNumber(transaction.amount)} {VE_LABEL}</strong>
        <span className={`${styles.status} ${statusClass}`}>{statusLabel}</span>
      </span>
    </li>
  )
}

TransactionItem.propTypes = {
  transaction: PropTypes.shape({
    id: PropTypes.string.isRequired,
    type: PropTypes.oneOf(['ad', 'bonus', 'streak']).isRequired,
    title: PropTypes.string.isRequired,
    amount: PropTypes.number.isRequired,
    timestamp: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
  }).isRequired,
}

export default TransactionItem
