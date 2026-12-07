/** Returns the local calendar date as a stable YYYY-MM-DD key. */
export function getDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Adds calendar days without changing the caller's Date instance. */
function dateDaysAgo(days, today = new Date()) {
  const date = new Date(today)
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() - days)
  return date
}

/** Reward thresholds shared by milestone UI, reducer validation, and bonus claims. */
export const STREAK_MILESTONES = [
  { id: 'streak-day-3', claimId: 'streak-day-3', refId: 'milestone:streak-day-3', days: 3, amount: 20, title: '3-Day Streak Reward' },
  { id: 'streak-day-7', claimId: 'bonus:streak-7-day', refId: 'bonus:streak-7-day', days: 7, amount: 50, title: '7-Day Streak Reward' },
  { id: 'streak-day-14', claimId: 'streak-day-14', refId: 'milestone:streak-day-14', days: 14, amount: 100, title: '14-Day Streak Reward' },
  { id: 'streak-day-30', claimId: 'streak-day-30', refId: 'milestone:streak-day-30', days: 30, amount: 250, title: '30-Day Streak Reward' },
]

/** Returns the local calendar dates with at least one credited ad transaction. */
function getAdActivityDateKeys(state) {
  return new Set(state.transactions
    .filter((transaction) => transaction.type === 'ad' && transaction.status === 'credited')
    .map((transaction) => getDateKey(new Date(transaction.timestamp))))
}

/** Selects the consecutive ad-watching streak through today or the previous day. */
export function selectStreakDays(state, today = new Date()) {
  const activityDateKeys = getAdActivityDateKeys(state)
  const firstDayOffset = activityDateKeys.has(getDateKey(today)) ? 0 : 1
  if (!activityDateKeys.has(getDateKey(dateDaysAgo(firstDayOffset, today)))) return 0

  let days = 0
  for (let offset = firstDayOffset; activityDateKeys.has(getDateKey(dateDaysAgo(offset, today))); offset += 1) {
    days += 1
  }
  return days
}

/** Selects the Monday-through-Sunday tracker from credited ad activity. */
export function selectStreakTracker(state, today = new Date()) {
  const activityDateKeys = getAdActivityDateKeys(state)
  const mondayOffset = (today.getDay() + 6) % 7
  const monday = dateDaysAgo(mondayOffset, today)
  const todayKey = getDateKey(today)

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + index)
    const dateKey = getDateKey(date)

    return {
      dateKey,
      day: new Intl.DateTimeFormat('en', { weekday: 'long' }).format(date),
      shortDay: new Intl.DateTimeFormat('en', { weekday: 'short' }).format(date),
      isToday: dateKey === todayKey,
      isComplete: activityDateKeys.has(dateKey),
      isPast: dateKey < todayKey,
    }
  })
}

/** Selects milestone state and progress from ledger activity and claimed IDs. */
export function selectStreakMilestones(state, today = new Date()) {
  const streakDays = selectStreakDays(state, today)
  const nextMilestone = STREAK_MILESTONES.find((milestone) => milestone.days > streakDays)

  return STREAK_MILESTONES.map((milestone) => {
    const claimed = state.claimedMilestoneIds.includes(milestone.claimId)
    const achieved = streakDays >= milestone.days
    return {
      ...milestone,
      claimed,
      achieved,
      isNext: nextMilestone?.id === milestone.id,
      status: claimed ? 'claimed' : achieved ? 'claimable' : nextMilestone?.id === milestone.id ? 'current' : 'upcoming',
      progress: Math.min(streakDays, milestone.days),
    }
  })
}

/** Sums the amounts in the provided ledger transactions. */
export function sumTransactions(transactions) {
  return transactions.reduce((total, transaction) => total + transaction.amount, 0)
}

/** Selects the current spendable VE balance from opening funds and the ledger. */
export function selectBalance(state) {
  return state.openingBalance + sumTransactions(state.transactions)
}

/** Selects lifetime earned VEs from the opening total and the ledger. */
export function selectLifetimeEarnings(state) {
  return state.openingLifetime + sumTransactions(state.transactions)
}

/** Selects the total amount credited on the local calendar day. */
export function selectTodayEarnings(state, today = new Date()) {
  const dateKey = getDateKey(today)
  return sumTransactions(state.transactions.filter(
    (transaction) => getDateKey(new Date(transaction.timestamp)) === dateKey,
  ))
}

/** Selects today's credited advertisement count. */
export function selectAdsWatchedToday(state, today = new Date()) {
  const dateKey = getDateKey(today)
  return state.transactions.filter((transaction) => (
    transaction.type === 'ad'
    && getDateKey(new Date(transaction.timestamp)) === dateKey
  )).length
}

/** Selects the total count of credited advertisement transactions. */
export function selectCompletedAds(state) {
  return state.transactions.filter((transaction) => transaction.type === 'ad').length
}

/** Selects the remaining daily ads, clamped to zero. */
export function selectRemainingAds(state, today = new Date()) {
  return Math.max(0, state.dailyAdLimit - selectAdsWatchedToday(state, today))
}

/** Selects the daily goal progress as a ratio between zero and one. */
export function selectDailyProgress(state, today = new Date()) {
  if (state.dailyGoal <= 0) return 0
  return Math.min(selectTodayEarnings(state, today), state.dailyGoal) / state.dailyGoal
}

/** Selects one earnings bar for each of the last seven local calendar days. */
export function selectWeeklyData(state, today = new Date()) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = dateDaysAgo(6 - index, today)
    const dayKey = getDateKey(date)
    const value = sumTransactions(state.transactions.filter(
      (transaction) => getDateKey(new Date(transaction.timestamp)) === dayKey,
    ))

    return {
      dateKey: dayKey,
      day: new Intl.DateTimeFormat('en', { weekday: 'short' }).format(date),
      value,
    }
  })
}

/** Selects the sum of the seven daily earnings bars. */
export function selectWeeklyEarnings(state, today = new Date()) {
  return selectWeeklyData(state, today).reduce((total, { value }) => total + value, 0)
}

/** Formats a transaction timestamp relative to the current time. */
export function formatRelativeTime(timestamp, now = new Date()) {
  const elapsedMinutes = Math.max(0, Math.floor((now.getTime() - new Date(timestamp).getTime()) / 60000))
  if (elapsedMinutes < 1) return 'Just now'
  if (elapsedMinutes < 60) return `${elapsedMinutes} ${elapsedMinutes === 1 ? 'minute' : 'minutes'} ago`

  const elapsedHours = Math.floor(elapsedMinutes / 60)
  if (elapsedHours < 24) return `${elapsedHours} ${elapsedHours === 1 ? 'hour' : 'hours'} ago`

  const elapsedDays = Math.floor(elapsedHours / 24)
  if (elapsedDays === 1) return 'Yesterday'
  return `${elapsedDays} days ago`
}

/** Selects newest transactions first, with legacy presentation fields for existing lists. */
export function selectRecentEarnings(state, limit = 5, now = new Date()) {
  return [...state.transactions]
    .sort((left, right) => new Date(right.timestamp) - new Date(left.timestamp))
    .slice(0, limit)
    .map((transaction) => ({
      ...transaction,
      reward: transaction.amount,
      timeAgo: formatRelativeTime(transaction.timestamp, now),
    }))
}
