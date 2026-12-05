import {
  CircleHelp,
  Clock3,
  Gift,
  LayoutDashboard,
  Settings,
  UserRound,
  Wallet,
  X,
} from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { FiArrowUpRight } from 'react-icons/fi'
import { logoLockup, premiumCrown } from '../../assets/index.js'
import { ROUTES } from '../../utils/constants.js'
import styles from './Sidebar.module.css'

const navigation = [
  { label: 'Dashboard', icon: LayoutDashboard, href: ROUTES.dashboard },
  { label: 'Watch Ads', icon: Gift, href: ROUTES.watchAds },
  { label: 'Rewards', icon: Gift, href: ROUTES.rewards },
  { label: 'Wallet', icon: Wallet, href: ROUTES.wallet },
  { label: 'History', icon: Clock3, href: ROUTES.history },
  { label: 'Profile', icon: UserRound, href: ROUTES.profile },
  { label: 'Settings', icon: Settings, href: ROUTES.settings },
  { label: 'Help & Support', icon: CircleHelp, href: ROUTES.help },
]

/** Renders primary navigation and the membership promotion. */
function Sidebar({ isOpen, onClose }) {
  const { pathname } = useLocation()
  const sidebarRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return undefined

    const sidebar = sidebarRef.current
    const focusable = () => [...sidebar.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )].filter((element) => element.getClientRects().length > 0)
    focusable()[0]?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return

      const items = focusable()
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  return (
    <aside
      aria-label="Main navigation"
      aria-modal={isOpen || undefined}
      className={`${styles.sidebar} ${isOpen ? styles.open : ''}`}
      id="primary-navigation"
      ref={sidebarRef}
      role={isOpen ? 'dialog' : undefined}
      tabIndex={-1}
    >
      <div className={styles.brandRow}>
        <NavLink aria-label="VELOOP home" className={styles.brand} to="/">
          <span className={styles.brandCrop}>
            <img
              alt=""
              aria-hidden="true"
              className={styles.brandLockup}
              height="768"
              src={logoLockup}
              width="1536"
            />
          </span>
        </NavLink>
        <button
          aria-label="Close navigation menu"
          className={styles.closeButton}
          onClick={onClose}
          type="button"
        >
          <X aria-hidden="true" size={20} />
        </button>
      </div>

      <div className={styles.navLabel}>MENU</div>
      <nav aria-label="Primary" className={styles.navList}>
        {navigation.map(({ label, icon: Icon, href }) => {
          const active = pathname === href || (label === 'Watch Ads' && pathname === '/watch-ads')

          return (
            <NavLink
              aria-current={active ? 'page' : undefined}
              className={`${styles.navItem} ${active ? styles.active : ''}`}
              key={label}
              onClick={onClose}
              to={href}
            >
              <Icon aria-hidden="true" className={styles.navIcon} size={19} />
              <span>{label}</span>
              {active && <span aria-hidden="true" className={styles.activeMarker} />}
            </NavLink>
          )
        })}
      </nav>

      <footer className={styles.sidebarBottom}>
        <div className={styles.premiumCard}>
          <span aria-hidden="true" className={styles.premiumIcon}>
            <img
              alt=""
              className={styles.premiumImage}
              height="30"
              src={premiumCrown}
              width="30"
            />
          </span>
          <p className={styles.premiumTitle}>Go Premium</p>
          <p className={styles.premiumText}>Unlock more ways to earn every day.</p>
          <Link className={styles.premiumButton} onClick={onClose} to={ROUTES.upgrade}>
            Explore plans <FiArrowUpRight aria-hidden="true" size={15} />
          </Link>
        </div>
        <p className={styles.copyright}>© 2025 VELOOP Rewards</p>
      </footer>
    </aside>
  )
}

export default Sidebar
