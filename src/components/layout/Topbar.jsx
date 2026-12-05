import { useEffect, useRef, useState } from 'react'
import { Bell, Menu, UserRound } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { coin } from '../../assets/index.js'
import { notifications } from '../../data/dummyData.js'
import { ROUTES, VE_LABEL } from '../../utils/constants.js'
import { formatNumber } from '../../utils/formatters.js'
import { useEarnings } from '../../hooks/useEarnings.js'
import styles from './Topbar.module.css'

const pageTitles = {
  [ROUTES.dashboard]: 'Dashboard',
  [ROUTES.rewards]: 'Rewards',
  [ROUTES.wallet]: 'Wallet',
  [ROUTES.history]: 'History',
  [ROUTES.profile]: 'Profile',
  [ROUTES.settings]: 'Settings',
  [ROUTES.help]: 'Help & Support',
  [ROUTES.upgrade]: 'Upgrade',
  [ROUTES.watchAdBonus]: 'Bonus Rewards',
}

/** Displays the page heading, VE balance, notifications, and account avatar. */
function Topbar({ onMenuClick, isMenuOpen, menuButtonRef }) {
  const { balance } = useEarnings()
  const { pathname } = useLocation()
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [hasUnread, setHasUnread] = useState(() => notifications.some((item) => item.unread))
  const notificationRef = useRef(null)
  const notificationButtonRef = useRef(null)
  const title = pathname === ROUTES.watchAds || pathname === '/watch-ads'
    ? 'Watch Ads'
    : pageTitles[pathname] || 'VELOOP Rewards'

  useEffect(() => {
    if (!notificationsOpen) return undefined

    const handlePointerDown = (event) => {
      if (!notificationRef.current?.contains(event.target)) setNotificationsOpen(false)
    }
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return
      setNotificationsOpen(false)
      notificationButtonRef.current?.focus()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [notificationsOpen])

  const toggleNotifications = () => {
    if (!notificationsOpen) setHasUnread(false)
    setNotificationsOpen((open) => !open)
  }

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
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.subtitle}>
            {title === 'Watch Ads' ? 'Watch ads and earn VEs' : 'VELOOP Rewards'}
          </p>
        </div>
      </div>
      <div className={styles.actions}>
        <div className={styles.notificationWrap} ref={notificationRef}>
          <button
            aria-controls="notifications-panel"
            aria-expanded={notificationsOpen}
            aria-label={`Notifications${hasUnread ? ', one unread' : ''}`}
            className={styles.notification}
            onClick={toggleNotifications}
            ref={notificationButtonRef}
            type="button"
          >
            <Bell aria-hidden="true" size={19} />
            {hasUnread && <span aria-hidden="true" className={styles.notificationDot} />}
          </button>
          {notificationsOpen && (
            <section aria-label="Notifications" className={styles.notificationPanel} id="notifications-panel">
              <header className={styles.notificationHeader}>
                <h2 className={styles.notificationTitle}>Notifications</h2>
                <span className={styles.notificationCount}>{notifications.length} updates</span>
              </header>
              <ul className={styles.notificationList}>
                {notifications.map((item) => (
                  <li key={item.id}>
                    <Link
                      className={styles.notificationItem}
                      onClick={() => setNotificationsOpen(false)}
                      to={item.route}
                    >
                      <span className={styles.notificationItemTitle}>{item.title}</span>
                      <span className={styles.notificationMessage}>{item.message}</span>
                      <span className={styles.notificationTime}>{item.time}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <Link
          aria-label={`Current balance: ${formatNumber(balance)} ${VE_LABEL}`}
          className={styles.balancePill}
          to={ROUTES.wallet}
        >
          <img alt="" aria-hidden="true" className={styles.coin} height="20" src={coin} width="20" />
          <span>{formatNumber(balance)} <span className={styles.balanceUnit}>{VE_LABEL}</span></span>
        </Link>
        <Link aria-label="Open profile" className={styles.avatar} to={ROUTES.profile}>
          <span className={styles.avatarInitials}>SM</span>
          <UserRound aria-hidden="true" className={styles.avatarIcon} size={17} />
        </Link>
      </div>
    </header>
  )
}

export default Topbar
