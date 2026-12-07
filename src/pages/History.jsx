import { useMemo, useState } from 'react'
import TransactionItem from '../components/common/TransactionItem.jsx'
import { useEarnings } from '../hooks/useEarnings.js'
import { getDateKey } from '../utils/selectors.js'
import { formatNumber } from '../utils/formatters.js'
import { VE_LABEL } from '../utils/constants.js'
import styles from './History.module.css'

const pageSize = 20
const filters = [
  { id: 'all', label: 'All' },
  { id: 'ad', label: 'Ads' },
  { id: 'bonus', label: 'Bonus' },
  { id: 'streak', label: 'Streak' },
]

/** Labels a transaction day as today, yesterday, or its calendar date. */
function getDayLabel(timestamp, todayKey) {
  const transactionDate = new Date(timestamp)
  const transactionKey = getDateKey(transactionDate)
  if (transactionKey === todayKey) return 'Today'

  const [year, month, day] = todayKey.split('-').map(Number)
  const yesterdayKey = getDateKey(new Date(year, month - 1, day - 1))
  if (transactionKey === yesterdayKey) return 'Yesterday'

  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(transactionDate)
}

/** Shows the full searchable-by-type VE transaction ledger. */
function History() {
  const { balance, dateKey, openingBalance, transactions } = useEarnings()
  const [activeFilter, setActiveFilter] = useState('all')
  const [visibleCount, setVisibleCount] = useState(pageSize)

  const newestFirst = useMemo(() => [...transactions].sort(
    (left, right) => new Date(right.timestamp) - new Date(left.timestamp),
  ), [transactions])

  const filterCounts = useMemo(
    () => Object.fromEntries(filters.map(({ id }) => [
      id,
      id === 'all' ? transactions.length : transactions.filter((item) => item.type === id).length,
    ])),
    [transactions],
  )

  const filteredTransactions = useMemo(
    () => activeFilter === 'all'
      ? newestFirst
      : newestFirst.filter((transaction) => transaction.type === activeFilter),
    [activeFilter, newestFirst],
  )

  const visibleTransactions = filteredTransactions.slice(0, visibleCount)
  const filteredTotal = filteredTransactions.reduce((total, transaction) => total + transaction.amount, 0)
  const allTransactionTotal = transactions.reduce((total, transaction) => total + transaction.amount, 0)
  const groupedTransactions = useMemo(() => {
    const groups = []
    for (const transaction of visibleTransactions) {
      const label = getDayLabel(transaction.timestamp, dateKey)
      const currentGroup = groups[groups.length - 1]
      if (!currentGroup || currentGroup.label !== label) {
        groups.push({ label, transactions: [transaction] })
      } else {
        currentGroup.transactions.push(transaction)
      }
    }
    return groups
  }, [dateKey, visibleTransactions])

  const handleFilterChange = (filterId) => {
    setActiveFilter(filterId)
    setVisibleCount(pageSize)
  }

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>YOUR ACTIVITY</span>
          <h2 className={styles.pageTitle}>Earnings History</h2>
          <p className={styles.pageDescription}>Every VE reward credited to your demo ledger.</p>
        </div>
      </header>

      <section aria-label="Transaction summary" className={styles.summary}>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Total entries</span>
          <strong className={styles.summaryValue}>{formatNumber(filteredTransactions.length)}</strong>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Total VEs in filtered list</span>
          <strong className={styles.summaryValue}>+{formatNumber(filteredTotal)} {VE_LABEL}</strong>
        </div>
      </section>

      <p className={styles.reconciliation}>
        Balance check: opening balance ({formatNumber(openingBalance)} {VE_LABEL}) + all transaction credits
        ({formatNumber(allTransactionTotal)} {VE_LABEL}) = available balance ({formatNumber(balance)} {VE_LABEL}).
      </p>

      <div aria-label="Filter transaction history" className={styles.filters} role="group">
        {filters.map(({ id, label }) => (
          <button
            aria-pressed={activeFilter === id}
            className={`${styles.filterChip} ${activeFilter === id ? styles.filterActive : ''}`}
            key={id}
            onClick={() => handleFilterChange(id)}
            type="button"
          >
            {label}
            <span className={styles.filterCount}>{formatNumber(filterCounts[id])}</span>
          </button>
        ))}
      </div>

      {filteredTransactions.length > 0 ? (
        <div className={styles.groups}>
          {groupedTransactions.map((group) => (
            <section aria-label={group.label} className={styles.dayGroup} key={group.label}>
              <h3 className={styles.groupTitle}>{group.label}</h3>
              <ul className={styles.transactionList}>
                {group.transactions.map((transaction) => (
                  <TransactionItem key={transaction.id} transaction={transaction} />
                ))}
              </ul>
            </section>
          ))}
          {visibleTransactions.length < filteredTransactions.length && (
            <button
              className={styles.loadMore}
              onClick={() => setVisibleCount((count) => Math.min(count + pageSize, filteredTransactions.length))}
              type="button"
            >
              Load more transactions
            </button>
          )}
        </div>
      ) : (
        <section aria-label="No transactions found" className={styles.emptyState}>
          <h3>No {activeFilter === 'all' ? 'transactions' : `${filters.find(({ id }) => id === activeFilter)?.label.toLowerCase()} transactions`} yet</h3>
          <p>New VE rewards will appear here after they are credited.</p>
        </section>
      )}
    </div>
  )
}

export default History
