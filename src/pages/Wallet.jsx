import { useState } from 'react'
import { ArrowDownToLine, ArrowUpRight, Landmark } from 'lucide-react'
import { Link } from 'react-router-dom'
import Toast from '../components/common/Toast.jsx'
import { coin } from '../assets/index.js'
import { useEarnings } from '../hooks/useEarnings.js'
import { MINIMUM_WITHDRAWAL_VES, ROUTES, VE_TO_RUPEE_RATE, VE_LABEL } from '../utils/constants.js'
import { formatNumber, getProgressPercent } from '../utils/formatters.js'
import styles from './Wallet.module.css'

const rupeeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

/** Shows the live VE balance, minimum withdrawal progress, and recent earnings. */
function Wallet() {
  const { balance, recentEarnings, withdrawBalance } = useEarnings()
  const [toast, setToast] = useState(null)
  const eligibleToWithdraw = balance >= MINIMUM_WITHDRAWAL_VES
  const progress = getProgressPercent(balance, MINIMUM_WITHDRAWAL_VES)
  const rupeeValue = balance * VE_TO_RUPEE_RATE

  const handleWithdraw = () => {
    if (!eligibleToWithdraw) return
    withdrawBalance()
    setToast({
      id: Date.now(),
      message: `Demo withdrawal request for ${rupeeFormatter.format(rupeeValue)} submitted.`,
    })
  }

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>YOUR REWARDS</span>
          <h2 className={styles.pageTitle}>Wallet</h2>
          <p className={styles.pageDescription}>Track your VE balance and manage demo withdrawals.</p>
        </div>
        <Link className={styles.earnLink} to={ROUTES.watchAds}>
          Earn more VEs <ArrowUpRight aria-hidden="true" size={16} />
        </Link>
      </header>

      <section aria-labelledby="wallet-balance-title" className={styles.balanceCard}>
        <div className={styles.balanceCopy}>
          <span className={styles.balanceLabel} id="wallet-balance-title">Available balance</span>
          <div className={styles.balanceValue}>
            <img alt="" className={styles.coinImage} height="48" src={coin} width="48" />
            <strong>{formatNumber(balance)}</strong>
            <span>{VE_LABEL}</span>
          </div>
          <p className={styles.fiatValue}>
            Estimated value <strong>{rupeeFormatter.format(rupeeValue)}</strong>
          </p>
        </div>
        <span className={styles.rateBadge}>100 VEs = Rs 10</span>
      </section>

      <div className={styles.contentGrid}>
        <section aria-labelledby="withdraw-title" className={styles.card}>
          <div className={styles.sectionHeading}>
            <span aria-hidden="true" className={styles.iconTile}>
              <Landmark size={19} />
            </span>
            <div>
              <h3 className={styles.sectionTitle} id="withdraw-title">Bank withdrawal</h3>
              <p className={styles.sectionDescription}>Minimum withdrawal: {formatNumber(MINIMUM_WITHDRAWAL_VES)} {VE_LABEL}</p>
            </div>
          </div>

          <div className={styles.progressLabel}>
            <span>{formatNumber(balance)} / {formatNumber(MINIMUM_WITHDRAWAL_VES)} {VE_LABEL}</span>
            <strong>{Math.round(progress)}%</strong>
          </div>
          <progress
            aria-label="Minimum withdrawal progress"
            className={styles.progress}
            max={MINIMUM_WITHDRAWAL_VES}
            value={Math.min(balance, MINIMUM_WITHDRAWAL_VES)}
          />
          <p className={eligibleToWithdraw ? styles.eligibilityReady : styles.eligibilityPending}>
            {eligibleToWithdraw
              ? 'You have met the minimum and can request a withdrawal.'
              : `${formatNumber(MINIMUM_WITHDRAWAL_VES - balance)} ${VE_LABEL} more needed to unlock withdrawals.`}
          </p>

          <button
            className={styles.withdrawButton}
            disabled={!eligibleToWithdraw}
            onClick={handleWithdraw}
            type="button"
          >
            <ArrowDownToLine aria-hidden="true" size={17} />
            Withdraw to Bank
          </button>
          <p className={styles.demoNote}>This requests your full available balance. Demo only; no bank transfer is processed.</p>
        </section>

        <section aria-labelledby="recent-wallet-title" className={styles.card}>
          <div className={styles.historyHeader}>
            <div>
              <h3 className={styles.sectionTitle} id="recent-wallet-title">Recent earnings</h3>
              <p className={styles.sectionDescription}>Your latest VE rewards</p>
            </div>
            <Link className={styles.historyLink} to={ROUTES.history}>View all</Link>
          </div>
          <ul className={styles.earningsList}>
            {recentEarnings.map((earning) => (
              <li className={styles.earning} key={earning.id}>
                <img alt="" className={styles.earningCoin} height="28" loading="lazy" src={coin} width="28" />
                <span className={styles.earningCopy}>
                  <strong>{earning.title}</strong>
                  <span>{earning.timeAgo}</span>
                </span>
                <strong className={styles.earningAmount}>+{formatNumber(earning.reward)} {VE_LABEL}</strong>
              </li>
            ))}
          </ul>
        </section>
      </div>
      {toast && <Toast key={toast.id} message={toast.message} onDismiss={() => setToast(null)} />}
    </div>
  )
}

export default Wallet
