import { useEffect, useState } from 'react'
import { getDateKey } from '../utils/streak.js'

/** Returns today's local date key and refreshes it at midnight or when visible. */
export default function useToday() {
  const [todayKey, setTodayKey] = useState(() => getDateKey())

  useEffect(() => {
    let timeoutId
    const updateToday = () => {
      const now = new Date()
      const nextDate = getDateKey(now)
      setTodayKey((currentDate) => (currentDate === nextDate ? currentDate : nextDate))

      window.clearTimeout(timeoutId)
      const midnight = new Date(now)
      midnight.setHours(24, 0, 0, 0)
      timeoutId = window.setTimeout(updateToday, Math.max(1, midnight.getTime() - now.getTime()))
    }

    document.addEventListener('visibilitychange', updateToday)
    updateToday()
    return () => {
      document.removeEventListener('visibilitychange', updateToday)
      window.clearTimeout(timeoutId)
    }
  }, [])

  return todayKey
}
