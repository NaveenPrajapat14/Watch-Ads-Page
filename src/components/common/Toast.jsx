import PropTypes from 'prop-types'
import { useEffect } from 'react'
import { Check, X } from 'lucide-react'
import styles from './Toast.module.css'

/** Shows a short-lived, accessible confirmation message. */
function Toast({ message, onDismiss }) {
  useEffect(() => {
    const timeoutId = window.setTimeout(onDismiss, 3000)
    return () => window.clearTimeout(timeoutId)
  }, [onDismiss])

  return (
    <div aria-live="polite" className={styles.toast} role="status">
      <span className={styles.iconCircle}>
        <Check aria-hidden="true" size={15} />
      </span>
      <span className={styles.message}>{message}</span>
      <button aria-label="Dismiss notification" className={styles.dismiss} onClick={onDismiss} type="button">
        <X aria-hidden="true" size={15} />
      </button>
    </div>
  )
}

Toast.propTypes = {
  message: PropTypes.string.isRequired,
  onDismiss: PropTypes.func.isRequired,
}

export default Toast
