import PropTypes from 'prop-types'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Clock3, Pause, X } from 'lucide-react'
import useBodyScrollLock from '../../hooks/useBodyScrollLock.js'
import useAdWatchTimer from '../../hooks/useAdWatchTimer.js'
import { VE_LABEL } from '../../utils/constants.js'
import { formatNumber, getProgressPercent } from '../../utils/formatters.js'
import RewardSuccess from './RewardSuccess.jsx'
import styles from './AdModal.module.css'

const ringCircumference = 2 * Math.PI * 35

/** Returns whether the page is visible and its window has focus. */
function isPageActive() {
  return document.visibilityState === 'visible' && document.hasFocus()
}

/** Provides the ready, timed playback, confirmation, and reward modal flow. */
function AdModal({
  ad,
  isOpen,
  onComplete,
  onClose,
  onStart,
  onLeave,
  onCreditError,
  onWatchNext,
  balance,
  todayEarnings,
  dailyGoal,
  remainingAds,
  canWatchNext,
}) {
  const [phase, setPhase] = useState('ready')
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)
  const dialogRef = useRef(null)
  const closeButtonRef = useRef(null)
  const stayButtonRef = useRef(null)
  const creditLockRef = useRef(false)
  const thresholdCallbackRef = useRef(null)
  const duration = ad?.duration ?? 1
  const onWatchThreshold = useCallback(
    (watchedMs) => thresholdCallbackRef.current?.(watchedMs),
    [],
  )
  const {
    activeWatchMs,
    getActiveWatchMs,
    isActive: isWatchActive,
    pause: pauseWatch,
    resume: resumeWatch,
    start: startWatch,
  } = useAdWatchTimer(duration * 1000 - 500, onWatchThreshold)
  const isPaused = phase === 'playing' && !isWatchActive

  const attemptCredit = useCallback(async function attemptCredit(watchedMs = getActiveWatchMs()) {
    if (!ad || creditLockRef.current) return
    creditLockRef.current = true
    pauseWatch()
    setShowLeaveConfirm(false)
    setPhase('crediting')
    try {
      await onComplete(ad, watchedMs)
      setPhase('success')
    } catch (error) {
      setPhase('creditError')
      onCreditError(error, ad)
    } finally {
      creditLockRef.current = false
    }
  }, [ad, getActiveWatchMs, onComplete, onCreditError, pauseWatch])
  useBodyScrollLock(isOpen)

  useEffect(() => {
    thresholdCallbackRef.current = attemptCredit
  }, [attemptCredit])

  const requestClose = useCallback(() => {
    if (phase === 'playing') {
      pauseWatch()
      setShowLeaveConfirm(true)
      return
    }
    if (phase === 'crediting') return
    if (phase === 'creditError' && ad) {
      onLeave(ad)
    }
    onClose()
  }, [ad, onClose, onLeave, pauseWatch, phase])

  const handlePageActivity = useCallback(() => {
    if (phase !== 'playing') return
    const shouldResume = !showLeaveConfirm && isPageActive()
    if (shouldResume) resumeWatch()
    else pauseWatch()
  }, [pauseWatch, phase, resumeWatch, showLeaveConfirm])

  useEffect(() => {
    if (!isOpen) return undefined

    const previousFocus = document.activeElement
    dialogRef.current?.focus()
    return () => {
      previousFocus?.focus?.()
    }
  }, [isOpen])

  useEffect(() => {
    document.addEventListener('visibilitychange', handlePageActivity)
    window.addEventListener('blur', handlePageActivity)
    window.addEventListener('focus', handlePageActivity)
    return () => {
      document.removeEventListener('visibilitychange', handlePageActivity)
      window.removeEventListener('blur', handlePageActivity)
      window.removeEventListener('focus', handlePageActivity)
    }
  }, [handlePageActivity])

  useEffect(() => {
    if (showLeaveConfirm) stayButtonRef.current?.focus()
    else if (phase !== 'ready') closeButtonRef.current?.focus()
  }, [phase, showLeaveConfirm])

  const handleKeyDown = useCallback((event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      requestClose()
      return
    }

    if (event.key !== 'Tab') return
    const dialog = dialogRef.current
    if (!dialog) return

    const focusable = [...dialog.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )].filter((element) => element.getClientRects().length > 0)
    if (focusable.length === 0) {
      event.preventDefault()
      dialog.focus()
      return
    }

    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
      event.preventDefault()
      first.focus()
    }
  }, [requestClose])

  useEffect(() => {
    if (!isOpen) return undefined
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown, isOpen])

  if (!isOpen || !ad) return null

  const elapsed = Math.min(duration, activeWatchMs / 1000)
  const timeLeft = Math.max(0, Math.ceil(duration - elapsed))
  const progressPercent = getProgressPercent(elapsed, duration)
  const ringOffset = ringCircumference * (1 - timeLeft / duration)
  const heading = phase === 'playing'
    ? 'Advertisement in progress'
    : phase === 'success'
      ? 'Reward earned'
      : phase === 'crediting'
        ? 'Crediting reward'
        : phase === 'creditError'
          ? 'Reward credit failed'
          : 'Watch advertisement'

  const handleStart = () => {
    if (!onStart(ad.instanceId || ad.id)) return
    startWatch()
    setPhase('playing')
  }

  const handleStay = () => {
    setShowLeaveConfirm(false)
    const shouldResume = isPageActive()
    if (shouldResume) resumeWatch()
    else pauseWatch()
  }

  const handleLeave = () => {
    onLeave(ad)
    onClose()
  }

  return createPortal(
    <div className={styles.overlay}>
      <section
        aria-labelledby="ad-modal-title"
        aria-modal="true"
        className={styles.dialog}
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <header className={styles.modalHeader}>
          <div className={styles.headerCopy}>
            <span className={styles.eyebrow}>SPONSORED AD</span>
            <h2 className={styles.modalTitle} id="ad-modal-title">{heading}</h2>
          </div>
          <button
            aria-label="Close advertisement"
            className={styles.closeButton}
            disabled={phase === 'crediting'}
            onClick={requestClose}
            ref={closeButtonRef}
            type="button"
          >
            <X aria-hidden="true" size={19} />
          </button>
        </header>

        {phase === 'ready' && (
          <div className={styles.ready}>
            <div className={`${styles.thumbnail} ${styles[`theme_${ad.theme}`]}`}>
              <img
                alt={ad.imageAlt}
                className={styles.productImage}
                height={ad.imageHeight}
                loading="lazy"
                src={ad.image}
                width={ad.imageWidth}
              />
              <span className={styles.thumbnailGlow} />
            </div>
            <h3 className={styles.adTitle}>{ad.title}</h3>
            <p className={styles.tagline}>{ad.tagline}</p>
            <div className={styles.watchMessage}>
              <Clock3 aria-hidden="true" size={16} />
              <span>Watch for {ad.duration} sec to earn <strong>+{formatNumber(ad.reward)} {VE_LABEL}</strong></span>
            </div>
            <button className={styles.startButton} onClick={handleStart} type="button">
              Start Watching
            </button>
            <button className={styles.cancelButton} onClick={onClose} type="button">
              Cancel
            </button>
          </div>
        )}

        {phase === 'crediting' && (
          <div aria-busy="true" className={styles.crediting} role="status">
            <span aria-hidden="true" className={styles.loadingSpinner} />
            <h3 className={styles.creditingTitle}>Crediting your reward</h3>
            <p className={styles.creditingText}>Please keep this window open for a moment.</p>
          </div>
        )}

        {phase === 'creditError' && (
          <div className={styles.crediting} role="alert">
            <h3 className={styles.creditingTitle}>Reward not credited</h3>
            <p className={styles.creditingText}>The ad was not verified, so no reward was added. The ad is available again.</p>
            <button className={styles.cancelButton} onClick={handleLeave} type="button">
              Close
            </button>
          </div>
        )}

        {phase === 'playing' && (
          <div className={styles.playing}>
            <div className={`${styles.player} ${styles[`theme_${ad.theme}`]}`}>
              <img
                alt={ad.imageAlt}
                className={styles.playerImage}
                height={ad.imageHeight}
                loading="lazy"
                src={ad.image}
                width={ad.imageWidth}
              />
              <span className={styles.playerPulse} />
              <span className={styles.playerLabel}>{ad.title}</span>
            </div>
            <div
              aria-label={`Time remaining: ${timeLeft} seconds`}
              aria-valuemax={duration}
              aria-valuemin={0}
              aria-valuenow={timeLeft}
              className={styles.countdown}
              role="timer"
            >
              <svg aria-hidden="true" className={styles.ring} viewBox="0 0 84 84">
                <circle className={styles.ringTrack} cx="42" cy="42" r="35" />
                <circle
                  className={styles.ringProgress}
                  cx="42"
                  cy="42"
                  r="35"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <span className={styles.seconds}>{timeLeft}</span>
              <span className={styles.secondsLabel}>sec</span>
            </div>
            <div className={styles.progressGroup}>
              <div
                aria-label="Advertisement progress"
                aria-valuemax={duration}
                aria-valuemin={0}
                aria-valuenow={elapsed}
                className={styles.progressTrack}
                role="progressbar"
              >
                <svg aria-hidden="true" className={styles.progressSvg} preserveAspectRatio="none" viewBox="0 0 100 8">
                  <rect className={styles.progressBack} height="8" rx="4" width="100" />
                  <rect className={styles.progressValue} height="8" rx="4" width={progressPercent} />
                </svg>
              </div>
              <div className={styles.timeRow}>
                <span>Ad progress</span>
                <span>{formatNumber(elapsed)} / {formatNumber(duration)} sec</span>
              </div>
            </div>
            <p className={styles.stayText}>
              {isPaused ? (
                <><Pause aria-hidden="true" size={15} />Timer paused. Come back to continue.</>
              ) : (
                'Stay on this screen to earn your reward'
              )}
            </p>
            <span className={styles.rewardBadge}>+{formatNumber(ad.reward)} {VE_LABEL}</span>
          </div>
        )}

        {phase === 'success' && (
          <RewardSuccess
            balance={balance}
            dailyGoal={dailyGoal}
            onContinue={onClose}
            onWatchNext={onWatchNext}
            canWatchNext={canWatchNext}
            remainingAds={remainingAds}
            reward={ad.reward}
            todayEarnings={todayEarnings}
          />
        )}

        {showLeaveConfirm && phase === 'playing' && (
          <div className={styles.confirmBackdrop}>
            <div
              aria-labelledby="leave-title"
              aria-modal="true"
              className={styles.confirmDialog}
              role="alertdialog"
            >
              <h3 className={styles.confirmTitle} id="leave-title">Leave now?</h3>
              <p className={styles.confirmText}>You will not earn the reward.</p>
              <div className={styles.confirmActions}>
                <button
                  className={styles.stayButton}
                  onClick={handleStay}
                  ref={stayButtonRef}
                  type="button"
                >
                  Stay
                </button>
                <button className={styles.leaveButton} onClick={handleLeave} type="button">
                  Leave
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>,
    document.body,
  )
}

const adShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  instanceId: PropTypes.string,
  title: PropTypes.string.isRequired,
  tagline: PropTypes.string.isRequired,
  duration: PropTypes.number.isRequired,
  reward: PropTypes.number.isRequired,
  theme: PropTypes.oneOf(['purple', 'green', 'orange', 'blue', 'teal', 'violet']).isRequired,
  image: PropTypes.string.isRequired,
  imageAlt: PropTypes.string.isRequired,
  imageWidth: PropTypes.number.isRequired,
  imageHeight: PropTypes.number.isRequired,
})

AdModal.propTypes = {
  ad: adShape,
  isOpen: PropTypes.bool.isRequired,
  onComplete: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  onStart: PropTypes.func.isRequired,
  onLeave: PropTypes.func.isRequired,
  onCreditError: PropTypes.func.isRequired,
  onWatchNext: PropTypes.func.isRequired,
  canWatchNext: PropTypes.bool.isRequired,
  balance: PropTypes.number.isRequired,
  todayEarnings: PropTypes.number.isRequired,
  dailyGoal: PropTypes.number.isRequired,
  remainingAds: PropTypes.number.isRequired,
}

export default AdModal
