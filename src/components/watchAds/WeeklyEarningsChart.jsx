import { useMemo, useRef } from 'react'
import { statsTrends, userSummary, weeklyData } from '../../data/dummyData.js'
import useCountUp from '../../hooks/useCountUp.js'
import useInView from '../../hooks/useInView.js'
import { useEarnings } from '../../hooks/useEarnings.js'
import { VE_LABEL } from '../../utils/constants.js'
import { formatNumber } from '../../utils/formatters.js'
import styles from './WeeklyEarningsChart.module.css'

const chartBaseline = 102
const chartHeight = 82
const barWidth = 22
const horizontalStep = 39

/** Visualizes the weekly VE total with a keyboard-accessible seven-day chart. */
function WeeklyEarningsChart() {
  const chartRef = useRef(null)
  const isInView = useInView(chartRef)
  const { weeklyEarnings } = useEarnings()
  const animatedTotal = useCountUp(isInView ? weeklyEarnings : 0)
  const chartData = useMemo(() => {
    const earnedThisSession = Math.max(0, weeklyEarnings - userSummary.weeklyEarnings)
    return weeklyData.map((item, index) => (
      index === weeklyData.length - 1
        ? { ...item, value: item.value + earnedThisSession }
        : item
    ))
  }, [weeklyEarnings])
  const maxValue = Math.max(...chartData.map((item) => item.value))

  return (
    <article aria-labelledby="weekly-earnings-title" className={styles.card} ref={chartRef}>
      <header className={styles.header}>
        <h2 className={styles.title} id="weekly-earnings-title">Weekly Earnings</h2>
        <span className={styles.trend}>+{statsTrends.weeklyVsLastWeek}% vs last week</span>
      </header>
      <p className={styles.total}>{formatNumber(animatedTotal)} <span>{VE_LABEL}</span></p>
      <div className={styles.chart} role="group" aria-label="Weekly earnings by day">
        <svg
          aria-label="Weekly earnings by weekday in VEs"
          className={styles.bars}
          preserveAspectRatio="none"
          role="group"
          viewBox="0 0 280 112"
        >
          <defs>
            <linearGradient id="weekly-bar-gradient" x1="0" x2="0" y1="0" y2="1">
              <stop className={styles.barGradientStart} offset="0%" />
              <stop className={styles.barGradientEnd} offset="100%" />
            </linearGradient>
            <linearGradient id="weekly-current-gradient" x1="0" x2="0" y1="0" y2="1">
              <stop className={styles.currentGradientStart} offset="0%" />
              <stop className={styles.currentGradientEnd} offset="100%" />
            </linearGradient>
          </defs>
          <line className={styles.baseline} x1="0" x2="280" y1={chartBaseline} y2={chartBaseline} />
          {chartData.map((item, index) => {
            const height = maxValue > 0 ? (item.value / maxValue) * chartHeight : 0
            const x = index * horizontalStep + 9

            return (
              <rect
                aria-label={`${item.day}: ${formatNumber(item.value)} ${VE_LABEL}`}
                className={`${styles.bar} ${index === chartData.length - 1 ? styles.todayBar : ''} ${isInView ? styles.barVisible : ''}`}
                height={height}
                key={item.day}
                role="img"
                tabIndex={0}
                title={`${item.day}: ${formatNumber(item.value)} ${VE_LABEL}`}
                width={barWidth}
                x={x}
                y={chartBaseline - height}
              >
                <title>{item.day}: {formatNumber(item.value)} {VE_LABEL}</title>
              </rect>
            )
          })}
        </svg>
        <div aria-hidden="true" className={styles.dayLabels}>
          {chartData.map((item) => (
            <span className={item.day === 'Sun' ? styles.currentDay : ''} key={item.day}>{item.day}</span>
          ))}
        </div>
      </div>
    </article>
  )
}

export default WeeklyEarningsChart
