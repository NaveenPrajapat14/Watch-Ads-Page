import PropTypes from 'prop-types'
import { useRef } from 'react'
import useInView from '../../hooks/useInView.js'
import { formatNumber } from '../../utils/formatters.js'
import styles from './ProgressBar.module.css'

/** Displays accessible daily progress with an in-view animated fill. */
function ProgressBar({ value, max, label, showValues, progressPercent }) {
  const progressRef = useRef(null)
  const isInView = useInView(progressRef)
  const accessibleValue = max > 0 ? Math.min(Math.max(value, 0), max) : 0

  return (
    <div className={styles.progressGroup}>
      <div className={styles.progressHeading}>
        <span className={styles.label}>{label}</span>
        {showValues && (
          <span className={styles.values}>
            {formatNumber(value)} / {formatNumber(max)} VEs
          </span>
        )}
      </div>
      <div
        aria-label={label}
        aria-valuemax={max}
        aria-valuemin={0}
        aria-valuenow={accessibleValue}
        className={styles.progressTrack}
        ref={progressRef}
        role="progressbar"
      >
        <svg aria-hidden="true" className={styles.progressSvg} preserveAspectRatio="none" viewBox="0 0 100 10">
          <defs>
            <linearGradient id="daily-progress-gradient" x1="0" x2="1" y1="0" y2="0">
              <stop className={styles.gradientStart} offset="0%" />
              <stop className={styles.gradientEnd} offset="100%" />
            </linearGradient>
          </defs>
          <rect className={styles.trackFill} height="10" rx="5" width="100" />
          <rect
            className={styles.progressFill}
            height="10"
            rx="5"
            width={isInView ? progressPercent : 0}
          />
        </svg>
      </div>
    </div>
  )
}

ProgressBar.propTypes = {
  value: PropTypes.number.isRequired,
  max: PropTypes.number.isRequired,
  label: PropTypes.string.isRequired,
  progressPercent: PropTypes.number.isRequired,
  showValues: PropTypes.bool,
}

ProgressBar.defaultProps = {
  showValues: false,
}

export default ProgressBar
