import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { infoShield } from '../../assets/index.js'
import styles from './InfoBanner.module.css'

const rewardFacts = [
  'Users earn VEs by watching advertisements.',
  'VEs can be converted to real cash.',
  'Withdrawals go to the linked bank account after minimum conditions are met.',
]

/** Explains VE redemption and reveals the three key reward facts on demand. */
function InfoBanner() {
  const [detailsOpen, setDetailsOpen] = useState(false)

  return (
    <section aria-labelledby="info-title" className={styles.banner}>
      <div className={styles.iconCircle}>
        <img
          alt=""
          aria-hidden="true"
          className={styles.iconImage}
          height="32"
          src={infoShield}
          width="32"
        />
      </div>
      <div className={styles.message}>
        <h2 className={styles.title} id="info-title">Your VEs. Your Rewards.</h2>
        <p className={styles.description}>
          Earn VEs by watching ads. Convert them into real cash and withdraw to your linked bank account once you meet the minimum withdrawal conditions.
        </p>
      </div>
      <button
        aria-controls="reward-details"
        aria-expanded={detailsOpen}
        className={styles.learnButton}
        onClick={() => setDetailsOpen((open) => !open)}
        type="button"
      >
        {detailsOpen ? 'Show Less' : 'Learn More'}
        <ChevronDown aria-hidden="true" className={detailsOpen ? styles.chevronOpen : ''} size={16} />
      </button>
      {detailsOpen && (
        <div className={styles.details} id="reward-details">
          <ul className={styles.factList}>
            {rewardFacts.map((fact) => <li key={fact}>{fact}</li>)}
          </ul>
        </div>
      )}
    </section>
  )
}

export default InfoBanner
