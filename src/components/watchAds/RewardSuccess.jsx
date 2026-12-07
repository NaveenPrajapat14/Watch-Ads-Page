import PropTypes from 'prop-types'
import { useEffect, useRef } from 'react'
import useCountUp from '../../hooks/useCountUp.js'
import { VE_LABEL } from '../../utils/constants.js'
import { formatNumber } from '../../utils/formatters.js'
import styles from './RewardSuccess.module.css'

/** Celebrates a completed ad and presents the updated earnings summary. */
function RewardSuccess({
  reward,
  balance,
  todayEarnings,
  dailyGoal,
  remainingAds,
  canWatchNext,
  onContinue,
  onWatchNext,
}) {
  const animatedReward = useCountUp(reward)
  const confettiFiredRef = useRef(false)

  useEffect(() => {
    if (confettiFiredRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined
    }
    confettiFiredRef.current = true

    const theme = window.getComputedStyle(document.documentElement)
    const colors = ['--color-primary', '--color-success', '--color-warning']
      .map((token) => theme.getPropertyValue(token).trim())
      .filter(Boolean)

    let isMounted = true
    import('canvas-confetti').then(({ default: confetti }) => {
      if (!isMounted) return
      confetti({
        particleCount: 34,
        spread: 54,
        startVelocity: 25,
        ticks: 90,
        origin: { y: 0.72 },
        colors,
        disableForReducedMotion: true,
      })
    })
    return () => {
      isMounted = false
      confettiFiredRef.current = false
    }
  }, [])

  return (
    <div className={styles.success}>
      <div aria-hidden="true" className={styles.checkWrap}>
        <svg className={styles.checkSvg} viewBox="0 0 84 84">
          <circle className={styles.checkRing} cx="42" cy="42" r="36" />
          <path className={styles.checkMark} d="m25 43 11 11 24-25" />
        </svg>
      </div>
      <h3 className={styles.title}>Reward Earned!</h3>
      <p className={styles.amount}>+{formatNumber(animatedReward)} {VE_LABEL}</p>
      <p className={styles.description}>Your VEs have been added to your balance.</p>

      <div className={styles.summary}>
        <div className={styles.summaryItem}>
          <span>New balance</span>
          <strong>{formatNumber(balance)} {VE_LABEL}</strong>
        </div>
        <div className={styles.summaryItem}>
          <span>Today</span>
          <strong>{formatNumber(todayEarnings)} / {formatNumber(dailyGoal)} {VE_LABEL}</strong>
        </div>
      </div>

      <div className={styles.actions}>
        <button className={styles.continueButton} onClick={onContinue} type="button">
          Continue
        </button>
        {remainingAds > 0 && canWatchNext && (
          <button className={styles.nextButton} onClick={onWatchNext} type="button">
            Watch Next Ad
          </button>
        )}
      </div>
    </div>
  )
}

RewardSuccess.propTypes = {
  reward: PropTypes.number.isRequired,
  balance: PropTypes.number.isRequired,
  todayEarnings: PropTypes.number.isRequired,
  dailyGoal: PropTypes.number.isRequired,
  remainingAds: PropTypes.number.isRequired,
  canWatchNext: PropTypes.bool.isRequired,
  onContinue: PropTypes.func.isRequired,
  onWatchNext: PropTypes.func.isRequired,
}

export default RewardSuccess
