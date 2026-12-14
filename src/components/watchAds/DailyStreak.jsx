import { Check, Flame } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { gift } from '../../assets/index.js'
import Toast from '../common/Toast.jsx'
import useCountUp from '../../hooks/useCountUp.js'
import { useEarnings } from '../../hooks/useEarnings.js'
import { selectStreakMilestones, selectStreakTracker } from '../../utils/selectors.js'
import styles from './DailyStreak.module.css'

/** Shows the ledger-based streak, weekly ad activity, and claimable rewards. */
function DailyStreak() {
  const { claimMilestone, streak, ...earnings } = useEarnings()
  const [toast, setToast] = useState(null)
  const [loadingDay, setLoadingDay] = useState(null)
  const claimLock = useRef(false)
  const claimTimer = useRef(null)
  const streakCount = useCountUp(streak.days)
  const tracker = selectStreakTracker(earnings)
  const milestones = selectStreakMilestones(earnings)
  const nextMilestone = milestones.find((milestone) => milestone.isNext)
  const todayComplete = streak.todayDone
  const claimableCount = milestones.filter((milestone) => milestone.status === 'claimable').length

  useEffect(() => () => window.clearTimeout(claimTimer.current), [])

  const handleClaim = (milestone) => {
    if (claimLock.current || milestone.status !== 'claimable') return

    claimLock.current = true
    setLoadingDay(milestone.days)
    claimTimer.current = window.setTimeout(() => {
      claimTimer.current = null
      const claimed = claimMilestone(milestone.days)
      claimLock.current = false
      setLoadingDay(null)
      if (claimed) {
        setToast({
          id: Date.now(),
          message: `+${milestone.amount} VEs from your ${milestone.days}-day streak.`,
        })
      } else {
        setToast({
          id: Date.now(),
          message: 'This streak reward is no longer available.',
          variant: 'error',
        })
      }
    }, 600)
  }

  return (
    <>
      <article aria-labelledby="daily-streak-title" className={styles.card}>
        <header className={styles.header}>
          <div className={styles.titleGroup}>
            <span className={styles.flameCircle}>
              <Flame aria-hidden="true" size={17} />
            </span>
            <h2 className={styles.title} id="daily-streak-title">Daily Streak</h2>
          </div>
          <div className={styles.giftCircle}>
            <img
              alt="Purple reward gift with a golden bow"
              className={styles.giftImage}
              height="768"
              loading="lazy"
              src={gift}
              width="768"
            />
          </div>
        </header>

        <div className={styles.streakValue}>
          <span className={styles.daysCount}>{streakCount}</span>
          <span className={styles.daysLabel}>Days</span>
        </div>
        <p className={styles.encouragement}>
          {todayComplete
            ? 'Streak secured for today. Come back tomorrow.'
            : 'Watch an ad today to keep your streak.'}
        </p>

        <ol aria-label="Weekly daily streak tracker" className={styles.tracker}>
          {tracker.map((day) => {
            return (
              <li
                aria-label={`${day.day} ${day.state}`}
                className={styles.trackerDay}
                key={day.dateKey}
              >
                <span className={`${styles.dayMarker} ${day.isToday ? styles.today : ''} ${day.isComplete ? styles.complete : ''} ${day.state === 'missed' ? styles.missed : ''}`}>
                  {day.isComplete ? <span aria-hidden="true" className={styles.checkMark} /> : null}
                  {day.state === 'today-pending' ? <span aria-hidden="true" className={styles.todayDot} /> : null}
                </span>
                <span aria-hidden="true" className={`${styles.dayLabel} ${day.isToday ? styles.todayLabel : ''} ${day.state === 'missed' ? styles.missedLabel : ''}`}>
                  {day.shortDay.slice(0, 1)}
                </span>
              </li>
            )
          })}
        </ol>

        <section aria-label="Streak milestones" className={styles.milestoneSection}>
          <div className={styles.milestoneHeading}>
            <h3 className={styles.milestoneTitle}>Milestone rewards</h3>
            <span aria-live="polite" className={styles.nextReward}>
              {claimableCount > 0
                ? `${claimableCount} ${claimableCount === 1 ? 'reward' : 'rewards'} ready to claim`
                : nextMilestone
                  ? `${nextMilestone.days - streak.days} days to next reward`
                  : 'All milestones claimed'}
            </span>
          </div>
          <ol className={styles.milestones}>
            {milestones.map((milestone) => (
              <li
                aria-label={`Day ${milestone.days} milestone, ${milestone.status}, +${milestone.amount} VEs`}
                className={`${styles.milestone} ${styles[milestone.status]} ${milestone.isNext ? styles.nextMilestone : ''}`}
                key={milestone.id}
              >
                <div className={styles.milestoneInfo}>
                  <span className={styles.milestoneDay}>Day {milestone.days}</span>
                  <span className={styles.milestoneAmount}>+{milestone.amount} VEs</span>
                  <progress
                    aria-label={`${milestone.days}-day milestone progress`}
                    className={styles.milestoneProgress}
                    max={milestone.days}
                    value={milestone.progress}
                  />
                </div>
                <div className={styles.milestoneAction}>
                  {milestone.status === 'claimable' ? (
                    <button
                      aria-busy={loadingDay === milestone.days}
                      className={styles.claimButton}
                      disabled={loadingDay !== null}
                      onClick={() => handleClaim(milestone)}
                      type="button"
                    >
                      {loadingDay === milestone.days ? 'Claiming…' : 'Claim'}
                    </button>
                  ) : milestone.status === 'claimed' ? (
                    <span className={styles.claimedBadge}>
                      <Check aria-hidden="true" size={13} />
                      Claimed
                    </span>
                  ) : (
                    <span className={styles.milestoneStatus}>
                      {milestone.status === 'current'
                        ? `${streak.days} / ${milestone.days} days`
                        : 'Upcoming'}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      </article>
      {toast && <Toast key={toast.id} message={toast.message} onDismiss={() => setToast(null)} />}
    </>
  )
}

export default DailyStreak
