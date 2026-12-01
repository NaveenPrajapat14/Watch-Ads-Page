import PropTypes from 'prop-types'
import { useRef } from 'react'
import useCountUp from '../../hooks/useCountUp.js'
import useInView from '../../hooks/useInView.js'
import { formatNumber } from '../../utils/formatters.js'
import styles from './StatCard.module.css'

const goalRingCircumference = 2 * Math.PI * 17

/** Presents one animated dashboard metric with a colored icon and context. */
function StatCard({
  icon: Icon,
  iconImage,
  iconImageAlt,
  iconTone,
  label,
  value,
  suffix = '',
  subText,
  subTone,
  goalProgress,
}) {
  const cardRef = useRef(null)
  const isInView = useInView(cardRef)
  const count = useCountUp(isInView ? value : 0)
  const goalPercent = goalProgress?.max > 0
    ? Math.min(100, Math.max(0, Math.round((goalProgress.value / goalProgress.max) * 100)))
    : 0
  const goalRingOffset = goalRingCircumference * (1 - goalPercent / 100)

  return (
    <article className={styles.card} ref={cardRef}>
      <div className={`${styles.cardHeader} ${goalProgress ? styles.headerWithGoal : ''}`}>
        <span className={`${styles.iconCircle} ${styles[`tone_${iconTone}`]}`}>
          {iconImage ? (
            <img
              alt={iconImageAlt}
              className={styles.iconImage}
              height="30"
              loading="lazy"
              src={iconImage}
              width="30"
            />
          ) : Icon ? (
            <Icon aria-hidden="true" size={19} strokeWidth={2} />
          ) : null}
        </span>
        <span className={styles.label}>{label}</span>
      </div>
      {goalProgress && (
        <div
          aria-label="Daily earnings goal"
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={goalPercent}
          className={styles.goalRing}
          role="progressbar"
        >
          <svg aria-hidden="true" viewBox="0 0 44 44">
            <circle className={styles.goalRingTrack} cx="22" cy="22" r="17" />
            <circle
              className={styles.goalRingValue}
              cx="22"
              cy="22"
              r="17"
              strokeDasharray={goalRingCircumference}
              strokeDashoffset={goalRingOffset}
            />
          </svg>
          <span aria-hidden="true" className={styles.goalPercent}>{goalPercent}%</span>
        </div>
      )}
      <p className={styles.value}>
        {formatNumber(count)}
        {suffix && <span className={styles.suffix}> {suffix}</span>}
      </p>
      <p className={`${styles.subText} ${styles[`sub_${subTone}`]}`}>{subText}</p>
    </article>
  )
}

StatCard.propTypes = {
  icon: PropTypes.elementType,
  iconImage: PropTypes.string,
  iconImageAlt: PropTypes.string,
  iconTone: PropTypes.oneOf(['green', 'gold', 'purple', 'blue']).isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.number.isRequired,
  suffix: PropTypes.string,
  subText: PropTypes.string.isRequired,
  subTone: PropTypes.oneOf(['positive', 'neutral', 'cta']).isRequired,
  goalProgress: PropTypes.shape({
    value: PropTypes.number.isRequired,
    max: PropTypes.number.isRequired,
  }),
}

export default StatCard
