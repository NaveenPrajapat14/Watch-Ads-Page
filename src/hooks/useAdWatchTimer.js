import { useCallback, useEffect, useRef, useState } from 'react'
import {
  getActiveWatchMs as readActiveWatchMs,
  setAdWatchActive,
  startAdWatch,
} from '../utils/adWatch.js'

/** Returns whether the document is visible and its window has focus. */
function isDocumentActive() {
  return typeof document !== 'undefined'
    && document.visibilityState === 'visible'
    && document.hasFocus()
}

/** Tracks elapsed ad time from timestamps, excluding hidden or unfocused periods. */
export default function useAdWatchTimer(thresholdMs, onThreshold) {
  const sessionRef = useRef(null)
  const thresholdReachedRef = useRef(false)
  const onThresholdRef = useRef(onThreshold)
  const [activeWatchMs, setActiveWatchMs] = useState(0)
  const [isActive, setIsActive] = useState(false)

  useEffect(() => {
    onThresholdRef.current = onThreshold
  }, [onThreshold])

  const getActiveWatchMs = useCallback(() => (
    readActiveWatchMs(sessionRef.current, Date.now())
  ), [])

  const setActive = useCallback((nextIsActive) => {
    const nextSession = setAdWatchActive(
      sessionRef.current,
      nextIsActive && isDocumentActive(),
      Date.now(),
    )
    sessionRef.current = nextSession
    setActiveWatchMs(readActiveWatchMs(nextSession, Date.now()))
    setIsActive(Boolean(nextSession && nextSession.activeSince !== null))
  }, [])

  const start = useCallback(() => {
    const now = Date.now()
    sessionRef.current = startAdWatch(now, isDocumentActive())
    thresholdReachedRef.current = false
    setActiveWatchMs(0)
    setIsActive(Boolean(sessionRef.current.activeSince !== null))
  }, [])

  const pause = useCallback(() => setActive(false), [setActive])
  const resume = useCallback(() => setActive(true), [setActive])

  useEffect(() => {
    if (!isActive) return undefined

    const intervalId = window.setInterval(() => {
      const watchedMs = getActiveWatchMs()
      setActiveWatchMs(watchedMs)
      if (!thresholdReachedRef.current && watchedMs >= thresholdMs) {
        thresholdReachedRef.current = true
        onThresholdRef.current?.(watchedMs)
      }
    }, 200)
    return () => window.clearInterval(intervalId)
  }, [getActiveWatchMs, isActive, thresholdMs])

  return {
    activeWatchMs,
    getActiveWatchMs,
    isActive,
    pause,
    resume,
    start,
  }
}
