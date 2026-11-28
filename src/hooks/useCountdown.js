import { useCallback, useEffect, useRef, useState } from 'react'

/** Counts down once per second and supports pause, resume, and reset. */
function useCountdown(seconds, onComplete) {
  const [timeLeft, setTimeLeft] = useState(seconds)
  const [isRunning, setIsRunning] = useState(seconds > 0)
  const callbackRef = useRef(onComplete)

  useEffect(() => {
    callbackRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    if (!isRunning || timeLeft <= 0) return undefined

    const intervalId = window.setInterval(() => {
      if (timeLeft <= 1) {
        setTimeLeft(0)
        setIsRunning(false)
        callbackRef.current?.()
        return
      }

      setTimeLeft(timeLeft - 1)
    }, 1000)
    return () => window.clearInterval(intervalId)
  }, [isRunning, timeLeft])

  const reset = useCallback((nextSeconds = seconds) => {
    setTimeLeft(nextSeconds)
    setIsRunning(nextSeconds > 0)
  }, [seconds])

  const pause = useCallback(() => setIsRunning(false), [])
  const resume = useCallback(() => setIsRunning(true), [])

  return { timeLeft, reset, pause, resume, isRunning }
}

export default useCountdown
