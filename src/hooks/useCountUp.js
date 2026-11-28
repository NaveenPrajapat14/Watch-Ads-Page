import { useEffect, useState, useSyncExternalStore } from 'react'

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function subscribeToMotionPreference(onChange) {
  if (typeof window === 'undefined') return () => {}

  const mediaQuery = window.matchMedia(reducedMotionQuery)
  mediaQuery.addEventListener('change', onChange)
  return () => mediaQuery.removeEventListener('change', onChange)
}

function getMotionPreference() {
  return typeof window !== 'undefined' && window.matchMedia(reducedMotionQuery).matches
}

function getServerMotionPreference() {
  return false
}

/** Animates a number to its target with an ease-out curve. */
function useCountUp(target, duration = 1200) {
  const [count, setCount] = useState(0)
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    getMotionPreference,
    getServerMotionPreference,
  )

  useEffect(() => {
    if (prefersReducedMotion || duration <= 0) return undefined

    let frameId
    let startTime

    const animate = (timestamp) => {
      if (startTime === undefined) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      const easedProgress = 1 - (1 - progress) ** 3
      setCount(Math.round(target * easedProgress))

      if (progress < 1) frameId = window.requestAnimationFrame(animate)
    }

    frameId = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(frameId)
  }, [target, duration, prefersReducedMotion])

  return prefersReducedMotion || duration <= 0 ? Math.round(target) : count
}

export default useCountUp
