import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import Toast from '../components/common/Toast.jsx'
import { giftPinkBow } from '../assets/index.js'
import { useEarnings } from '../hooks/useEarnings.js'
import { getBonusRewards } from '../utils/bonusRewards.js'
import { formatNumber } from '../utils/formatters.js'
import { ROUTES, VE_LABEL } from '../utils/constants.js'
import styles from './WatchAdBonus.module.css'

/** Renders daily bonus offers, their eligibility, progress, and claim state. */
function WatchAdBonus() {
  const earnings = useEarnings()
  const { claimBonus } = earnings
  const bonuses = getBonusRewards(earnings)
  const [loadingBonusId, setLoadingBonusId] = useState(null)
  const [toast, setToast] = useState(null)
  const claimLockRef = useRef(false)
  const claimTimerRef = useRef(null)

  useEffect(() => () => window.clearTimeout(claimTimerRef.current), [])

  const handleClaim = useCallback((bonus) => {
    if (claimLockRef.current || bonus.status !== 'Eligible') return

    claimLockRef.current = true
    setLoadingBonusId(bonus.id)
    claimTimerRef.current = window.setTimeout(() => {
      const credited = claimBonus(bonus.id, bonus.title, bonus.amount, Boolean(bonus.onceEver))
      claimLockRef.current = false
      claimTimerRef.current = null
      setLoadingBonusId(null)
      if (credited) {
        setToast({
          id: Date.now(),
          message: `+${formatNumber(bonus.amount)} ${VE_LABEL} added to your balance.`,
        })
      }
    }, 600)
  }, [claimBonus, setToast])

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <span aria-hidden="true" className={styles.iconCircle}>
          <img alt="" className={styles.giftImage} height="768" src={giftPinkBow} width="768" />
          <Sparkles className={styles.sparkle} size={15} />
        </span>
        <div className={styles.headerCopy}>
          <span className={styles.eyebrow}>SPECIAL OFFERS</span>
          <h2 className={styles.title} id="bonus-page-title">Bonus Rewards</h2>
          <p className={styles.pageDescription}>
            Earn additional VEs by meeting each offer&apos;s eligibility requirements.
          </p>
        </div>
      </header>

      <section aria-labelledby="bonus-page-title" className={styles.grid}>
        {bonuses.map((bonus) => {
          const isLoading = loadingBonusId === bonus.id
          const isClaimDisabled = loadingBonusId !== null || bonus.status !== 'Eligible'

          return (
            <article className={styles.card} key={bonus.id}>
              <div className={styles.cardHeader}>
                <h3 className={styles.cardTitle}>{bonus.title}</h3>
                <span className={styles.amount}>
                  +{formatNumber(bonus.amount)} {VE_LABEL}
                </span>
              </div>
              <p className={styles.eligibility}>{bonus.eligibility}</p>
              <div className={styles.progressGroup}>
                <div className={styles.progressCopy}>
                  <span>Progress</span>
                  <span>{bonus.progressText}</span>
                </div>
                <progress
                  aria-label={`${bonus.title} progress`}
                  className={styles.progress}
                  max={bonus.goal}
                  value={bonus.progress}
                />
              </div>
              <div className={styles.cardFooter}>
                <span className={`${styles.status} ${styles[`status_${bonus.status.toLowerCase()}`]}`}>
                  {bonus.status}
                </span>
                {bonus.status === 'Eligible' && (
                  <button
                    aria-busy={isLoading}
                    className={styles.claimButton}
                    disabled={isClaimDisabled}
                    onClick={() => handleClaim(bonus)}
                    type="button"
                  >
                    {isLoading ? <span className={styles.spinner} aria-hidden="true" /> : null}
                    {isLoading ? 'Claiming…' : 'Claim'}
                  </button>
                )}
              </div>
            </article>
          )
        })}
      </section>

      <Link className={styles.backLink} to={ROUTES.watchAds}>
        <ArrowLeft aria-hidden="true" size={16} />
        Back to Watch Ads
      </Link>
      {toast && <Toast key={toast.id} message={toast.message} onDismiss={() => setToast(null)} />}
    </div>
  )
}

export default WatchAdBonus
