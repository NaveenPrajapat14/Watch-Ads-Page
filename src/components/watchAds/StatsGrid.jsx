import PropTypes from 'prop-types'
import { CirclePlay, ClipboardList, Wallet } from 'lucide-react'
import { coin } from '../../assets/index.js'
import { statsTrends } from '../../data/dummyData.js'
import StatCard from './StatCard.jsx'
import styles from './StatsGrid.module.css'

/** Arranges the four key daily and lifetime metrics in a responsive grid. */
function StatsGrid({
  todayEarnings,
  lifetimeEarnings,
  adsWatchedToday,
  remainingAds,
  dailyProgress,
}) {
  const cards = [
    {
      icon: Wallet,
      iconTone: 'green',
      label: "Today's Earnings",
      value: todayEarnings,
      goalProgress: { percent: dailyProgress * 100 },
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
      value: remainingAds,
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
  lifetimeEarnings: PropTypes.number,
  adsWatchedToday: PropTypes.number,
  remainingAds: PropTypes.number,
  dailyProgress: PropTypes.number,
}

export default StatsGrid
