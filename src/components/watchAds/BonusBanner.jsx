import { Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { gift } from '../../assets/index.js'
import { useEarnings } from '../../hooks/useEarnings.js'
import { getClaimableBonusCount } from '../../utils/bonusRewards.js'
import { ROUTES } from '../../utils/constants.js'
import styles from './BonusBanner.module.css'

/** Shows the number of claimable bonuses and links to their eligibility details. */
function BonusBanner() {
  const earnings = useEarnings()
  const claimableCount = getClaimableBonusCount(earnings)
  const description = claimableCount === 0
    ? 'Complete the requirements to unlock extra VEs.'
    : `${claimableCount} ${claimableCount === 1 ? 'bonus is' : 'bonuses are'} ready to claim.`

  return (
    <Link
      aria-label={`Bonus Rewards. ${description} View bonuses.`}
      className={styles.banner}
      to={ROUTES.watchAdBonus}
    >
      <span aria-hidden="true" className={styles.iconCircle}>
        <img
          alt=""
          aria-hidden="true"
          className={styles.giftImage}
          height="768"
          loading="lazy"
          src={gift}
          width="768"
        />
        <Sparkles className={styles.sparkle} size={13} />
      </span>
      <span className={styles.copy}>
        <span className={styles.title}>Bonus Rewards</span>
        <span className={styles.description}>{description}</span>
      </span>
      <span className={styles.cta}>
        {claimableCount > 0 ? `Claim ${claimableCount} ${claimableCount === 1 ? 'bonus' : 'bonuses'}` : 'View Bonuses'}
      </span>
    </Link>
  )
}

BonusBanner.propTypes = {}

export default BonusBanner
