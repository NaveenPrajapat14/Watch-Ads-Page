import { Gift, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { bonusBanner } from '../../data/dummyData.js'
import styles from './BonusBanner.module.css'

/** Links the user to the upcoming bonus rewards offers. */
function BonusBanner() {
  return (
    <Link
      aria-label={`${bonusBanner.title} ${bonusBanner.cta}`}
      className={styles.banner}
      to={bonusBanner.route}
    >
      <span aria-hidden="true" className={styles.iconCircle}>
        <Gift className={styles.giftIcon} size={23} />
        <Sparkles className={styles.sparkle} size={13} />
      </span>
      <span className={styles.copy}>
        <span className={styles.title}>{bonusBanner.title}</span>
        <span className={styles.description}>{bonusBanner.text}</span>
      </span>
      <span className={styles.cta}>{bonusBanner.cta}</span>
    </Link>
  )
}

BonusBanner.propTypes = {}

export default BonusBanner
