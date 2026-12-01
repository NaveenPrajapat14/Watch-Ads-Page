import PropTypes from 'prop-types'
import { CirclePlay, ClipboardList, Wallet } from 'lucide-react'
import { coin } from '../../assets/index.js'
import { statsTrends, userSummary } from '../../data/dummyData.js'
import StatCard from './StatCard.jsx'
import styles from './StatsGrid.module.css'

/** Arranges the four key daily and lifetime metrics in a responsive grid. */
function StatsGrid({
  todayEarnings = userSummary.todayEarnings,
  dailyGoal = userSummary.dailyGoal,
  lifetimeEarnings = userSummary.lifetimeEarnings,
  adsWatchedToday = userSummary.adsWatchedToday,
  availableCount = userSummary.remainingAds,
}) {
  const cards = [
    {
      icon: Wallet,
      iconTone: 'green',
      label: "Today's Earnings",
      value: todayEarnings,
      goalProgress: { value: todayEarnings, max: dailyGoal },
      suffix: 'VEs',
      subText: `↑ ${statsTrends.todayVsYesterday}% vs yesterday`,
      subTone: 'positive',
    },
    {
      iconImage: coin,
      iconImageAlt: 'Gold VE coin',
      iconTone: 'gold',
      label: 'Lifetime Earnings',
      value: lifetimeEarnings,
      suffix: 'VEs',
      subText: 'All time',
      subTone: 'neutral',
    },
    {
      icon: CirclePlay,
      iconTone: 'purple',
      label: 'Ads Watched Today',
      value: adsWatchedToday,
      subText: `↑ ${statsTrends.adsVsYesterday} vs yesterday`,
      subTone: 'positive',
    },
    {
      icon: ClipboardList,
      iconTone: 'blue',
      label: 'Remaining Ads',
      value: availableCount,
      subText: 'Start watching now!',
      subTone: 'cta',
    },
  ]

  return (
    <section aria-label="Your earnings at a glance" className={styles.grid}>
      {cards.map((card) => (
        <div className={styles.item} key={card.label}>
          <StatCard {...card} />
        </div>
      ))}
    </section>
  )
}

StatsGrid.propTypes = {
  todayEarnings: PropTypes.number,
  dailyGoal: PropTypes.number,
  lifetimeEarnings: PropTypes.number,
  adsWatchedToday: PropTypes.number,
  availableCount: PropTypes.number,
}

export default StatsGrid
