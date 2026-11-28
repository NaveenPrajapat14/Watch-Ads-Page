/** Formats numeric values with the en-US thousands separator. */
export function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(value)
}

/** Formats a non-negative number of seconds as mm:ss. */
export function formatTime(seconds) {
  const safeSeconds = Math.max(0, Math.floor(seconds))
  const minutes = Math.floor(safeSeconds / 60)
  const remainder = safeSeconds % 60

  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`
}

/** Converts progress to a percentage clamped between 0 and 100. */
export function getProgressPercent(current, goal) {
  if (goal <= 0) return 0
  return Math.min(100, Math.max(0, (current / goal) * 100))
}
