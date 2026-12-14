/** Returns the local calendar date as a stable YYYY-MM-DD key. */
export function getDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Adds calendar days without changing the caller's Date instance. */
export function dateDaysAgo(days, today = new Date()) {
  const date = new Date(today)
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() - days)
  return date
}

/** Derives streak and rolling tracker data solely from ad transactions. */
export function getStreakData(state, today = new Date()) {
  const activeDays = new Set(state.transactions
    .filter((transaction) => transaction.type === 'ad')
    .map((transaction) => getDateKey(new Date(transaction.timestamp))))
  const todayKey = getDateKey(today)
  const todayDone = activeDays.has(todayKey)
  const endingOffset = todayDone ? 0 : 1
  let streak = 0

  if (activeDays.has(getDateKey(dateDaysAgo(endingOffset, today)))) {
    while (activeDays.has(getDateKey(dateDaysAgo(endingOffset + streak, today)))) {
      streak += 1
    }
  }

  const streakStartDate = streak > 0
    ? getDateKey(dateDaysAgo(endingOffset + streak - 1, today))
    : null
  const tracker = Array.from({ length: 7 }, (_, index) => {
    const date = dateDaysAgo(6 - index, today)
    const dateKey = getDateKey(date)
    const isToday = dateKey === todayKey
    const completed = activeDays.has(dateKey)
    const stateName = completed ? 'completed' : isToday ? 'today-pending' : 'missed'

    return {
      dateKey,
      day: new Intl.DateTimeFormat('en', { weekday: 'long' }).format(date),
      shortDay: new Intl.DateTimeFormat('en', { weekday: 'short' }).format(date),
      isToday,
      isComplete: completed,
      isPast: !isToday,
      state: stateName,
    }
  })

  return { activeDays, streak, streakStartDate, todayDone, tracker }
}
