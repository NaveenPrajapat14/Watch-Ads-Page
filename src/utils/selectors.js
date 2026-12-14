import { dateDaysAgo, getDateKey, getStreakData } from './streak.js'

export { getDateKey } from './streak.js'

/** Reward thresholds shared by milestone UI and reducer validation. */
export const STREAK_MILESTONES = [
  { id: 'streak-day-3', days: 3, amount: 20, title: '3-Day Streak Reward' },
  { id: 'streak-day-7', days: 7, amount: 50, title: '7-Day Streak Reward' },
  { id: 'streak-day-14', days: 14, amount: 100, title: '14-Day Streak Reward' },
  { id: 'streak-day-30', days: 30, amount: 250, title: '30-Day Streak Reward' },
]

/** Selects the consecutive ad-watching streak through today or the previous day. */
export function selectStreakDays(state, today = new Date()) {
  return getStreakData(state, today).streak
}

/** Selects the rolling seven-day tracker from ad activity. */
export function selectStreakTracker(state, today = new Date()) {
  return getStreakData(state, today).tracker
}

/** Selects milestone state and progress from ledger activity and cycle transactions. */
export function selectStreakMilestones(state, today = new Date()) {
  const streakData = getStreakData(state, today)
  const streakDays = streakData.streak
  const nextMilestone = STREAK_MILESTONES.find((milestone) => milestone.days > streakDays)

  return STREAK_MILESTONES.map((milestone) => {
    const refId = streakData.streakStartDate
      ? `${streakData.streakStartDate}:${milestone.days}`
      : null
    const claimed = Boolean(refId && state.transactions.some((transaction) => (
      transaction.type === 'streak' && transaction.refId === refId
    )))
    const achieved = streakDays >= milestone.days
    const isNext = nextMilestone?.id === milestone.id
    return {
      ...milestone,
      refId,
      claimed,
      achieved,
      isNext,
      status: claimed ? 'claimed' : achieved ? 'claimable' : isNext ? 'current' : 'upcoming',
      progress: achieved ? milestone.days : isNext ? streakDays : 0,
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
