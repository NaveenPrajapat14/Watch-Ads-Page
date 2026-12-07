import PropTypes from 'prop-types'
import { useEffect } from 'react'
import { AlertTriangle, Check, X } from 'lucide-react'
import styles from './Toast.module.css'

/** Shows an accessible success or error message with an optional retry action. */
function Toast({ message, onDismiss, variant = 'success', actionLabel, onAction }) {
  useEffect(() => {
    const timeoutId = window.setTimeout(onDismiss, variant === 'error' ? 8000 : 3000)
    return () => window.clearTimeout(timeoutId)
  }, [onDismiss, variant])

  const isError = variant === 'error'
  const StatusIcon = isError ? AlertTriangle : Check

  return (
    <div
      aria-live={isError ? 'assertive' : 'polite'}
      className={`${styles.toast} ${isError ? styles.error : ''}`}
      role={isError ? 'alert' : 'status'}
    >
      <span className={styles.iconCircle}>
        <StatusIcon aria-hidden="true" size={15} />
      </span>
      <span className={styles.message}>{message}</span>
      {onAction && actionLabel && (
        <button className={styles.action} onClick={onAction} type="button">
          {actionLabel}
        </button>
      )}
      <button aria-label="Dismiss notification" className={styles.dismiss} onClick={onDismiss} type="button">
        <X aria-hidden="true" size={15} />
      </button>
    </div>
  )
}

Toast.propTypes = {
  message: PropTypes.string.isRequired,
  onDismiss: PropTypes.func.isRequired,
  variant: PropTypes.oneOf(['success', 'error']),
  actionLabel: PropTypes.string,
  onAction: PropTypes.func,
}

export default Toast
