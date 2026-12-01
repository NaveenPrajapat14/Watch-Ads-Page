import { Flame } from 'lucide-react'
import { gift } from '../../assets/index.js'
import useCountUp from '../../hooks/useCountUp.js'
import { streakData, userSummary } from '../../data/dummyData.js'
import styles from './DailyStreak.module.css'

const weekDays = [
  { short: 'M', full: 'Monday' },
  { short: 'T', full: 'Tuesday' },
  { short: 'W', full: 'Wednesday' },
  { short: 'T', full: 'Thursday' },
  { short: 'F', full: 'Friday' },
  { short: 'S', full: 'Saturday' },
  { short: 'S', full: 'Sunday' },
]

/** Shows the current streak and this week's daily check-in progress. */
function DailyStreak() {
  const streakCount = useCountUp(userSummary.streakDays)

  return (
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
      <p className={styles.encouragement}>Keep it up!</p>

      <ol aria-label="Weekly daily streak tracker" className={styles.tracker}>
        {weekDays.map((day, index) => {
          const isToday = index === streakData.todayIndex
          const isComplete = streakData.completed[index]
          const stateLabel = isToday ? 'today' : isComplete ? 'completed' : 'upcoming'

          return (
            <li
              aria-label={`${day.full} ${stateLabel}`}
              className={styles.trackerDay}
              key={`${day.full}-${index}`}
            >
              <span className={`${styles.dayMarker} ${isToday ? styles.today : ''} ${isComplete ? styles.complete : ''}`}>
                {isComplete ? <span aria-hidden="true" className={styles.checkMark} /> : null}
                {isToday && !isComplete ? <span aria-hidden="true" className={styles.todayDot} /> : null}
              </span>
              <span aria-hidden="true" className={`${styles.dayLabel} ${isToday ? styles.todayLabel : ''}`}>
                {day.short}
              </span>
            </li>
          )
        })}
      </ol>
    </article>
  )
}

export default DailyStreak
