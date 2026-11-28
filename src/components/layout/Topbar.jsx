import { Bell, Menu } from 'lucide-react'
import { VE_LABEL } from '../../utils/constants.js'
import { formatNumber } from '../../utils/formatters.js'
import { useEarnings } from '../../hooks/useEarnings.js'
import styles from './Topbar.module.css'

/** Displays the page heading, VE balance, notifications, and account avatar. */
function Topbar({ onMenuClick, isMenuOpen, menuButtonRef }) {
  const { balance } = useEarnings()

  return (
    <header className={styles.topbar}>
      <div className={styles.headingGroup}>
        <button
          aria-label="Open navigation menu"
          aria-controls="primary-navigation"
          aria-expanded={isMenuOpen}
          className={styles.menuButton}
          onClick={onMenuClick}
          ref={menuButtonRef}
          type="button"
        >
          <Menu aria-hidden="true" size={21} />
        </button>
        <div>
          <h1 className={styles.title}>Watch Ads</h1>
          <p className={styles.subtitle}>Watch ads and earn VEs</p>
        </div>
      </div>
      <div className={styles.actions}>
        <button aria-label="Notifications, one unread" className={styles.notification} type="button">
          <Bell aria-hidden="true" size={19} />
          <span aria-hidden="true" className={styles.notificationDot} />
        </button>
        <div
          aria-label={`Current balance: ${formatNumber(balance)} ${VE_LABEL}`}
          aria-atomic="true"
          aria-live="polite"
          className={styles.balancePill}
          role="status"
        >
          <span aria-hidden="true" className={styles.coin}>V</span>
          <span>{formatNumber(balance)} <span className={styles.balanceUnit}>{VE_LABEL}</span></span>
        </div>
        <button aria-label="Account menu for Sarah Miller" className={styles.avatar} type="button">
          SM
        </button>
      </div>
    </header>
  )
}

export default Topbar
