import DailyStreak from './DailyStreak.jsx'
import RecentEarnings from './RecentEarnings.jsx'
import WeeklyEarningsChart from './WeeklyEarningsChart.jsx'
import styles from './InsightsRow.module.css'

/** Arranges the streak, recent rewards, and weekly chart in a responsive row. */
function InsightsRow() {
  return (
    <section aria-label="Your rewards insights" className={styles.row}>
      <DailyStreak />
      <RecentEarnings />
      <WeeklyEarningsChart />
    </section>
  )
}

InsightsRow.propTypes = {}

export default InsightsRow
