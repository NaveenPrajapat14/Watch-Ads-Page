import { Gift, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../utils/constants.js'
import styles from './WatchAdBonus.module.css'

/** Presents a polished placeholder for upcoming bonus reward offers. */
function WatchAdBonus() {
  return (
    <section aria-labelledby="bonus-page-title" className={styles.placeholder}>
      <span aria-hidden="true" className={styles.iconCircle}>
        <Gift className={styles.giftIcon} size={29} />
        <Sparkles className={styles.sparkle} size={15} />
      </span>
      <span className={styles.eyebrow}>SPECIAL OFFERS</span>
      <h2 id="bonus-page-title">Bonus Rewards - Coming soon</h2>
      <p>We&apos;re preparing extra ways for you to earn VEs. Check back soon for special offers.</p>
      <Link className={styles.backLink} to={ROUTES.watchAds}>Back to Watch Ads</Link>
    </section>
  )
}

export default WatchAdBonus
