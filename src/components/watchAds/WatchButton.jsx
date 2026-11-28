import { useState } from 'react'
import PropTypes from 'prop-types'
import { Check, Play } from 'lucide-react'
import styles from './WatchButton.module.css'

/** Renders the available, watching, disabled, or completed ad action. */
function WatchButton({ status, onClick, label }) {
  const [rippleCount, setRippleCount] = useState(0)
  const isAvailable = status === 'available'
  const displayLabel = status === 'watching'
    ? 'Watching...'
    : status === 'completed'
      ? 'Watched'
      : status === 'disabled'
        ? 'Unavailable'
        : label
  const handleClick = () => {
    setRippleCount((count) => count + 1)
    onClick()
  }

  return (
    <button
      aria-disabled={!isAvailable}
      className={`${styles.button} ${styles[`status_${status}`]}`}
      disabled={!isAvailable}
      onClick={handleClick}
      type="button"
    >
      {status === 'watching' ? (
        <span aria-hidden="true" className={styles.spinner} />
      ) : status === 'completed' ? (
        <Check aria-hidden="true" className={styles.icon} size={16} />
      ) : (
        <Play aria-hidden="true" className={styles.icon} size={15} />
      )}
      <span>{displayLabel}</span>
      {isAvailable && rippleCount > 0 && (
        <span aria-hidden="true" className={styles.ripple} key={rippleCount} />
      )}
    </button>
  )
}

WatchButton.propTypes = {
  status: PropTypes.oneOf(['available', 'watching', 'completed', 'disabled']).isRequired,
  onClick: PropTypes.func.isRequired,
  label: PropTypes.string.isRequired,
}

export default WatchButton
