import { describe, expect, it } from 'vitest'
import {
  getDateKey,
  selectAdsWatchedToday,
  selectBalance,
  selectDailyProgress,
  selectLifetimeEarnings,
  selectRemainingAds,
  selectStreakDays,
  selectStreakTracker,
  selectTodayEarnings,
  selectWeeklyData,
  selectWeeklyEarnings,
} from './selectors.js'

const today = new Date(2026, 11, 7, 12)

/** Builds a credited transaction at a fixed local calendar-day offset. */
function transaction(type, amount, daysAgo, id) {
  const timestamp = new Date(today)
  timestamp.setDate(timestamp.getDate() - daysAgo)
  return {
    id,
    type,
    title: id,
    amount,
    timestamp: timestamp.toISOString(),
    status: 'credited',
    refId: id,
  }
}

/** Creates the minimum selector input shape. */
function stateWith(transactions) {
  return {
    openingBalance: 500,
    openingLifetime: 1000,
    dailyGoal: 50,
    dailyAdLimit: 2,
    transactions,
    claimedBonusIds: [],
    claimedMilestoneIds: [],
    streak: { days: 0 },
    adBatch: { batchId: 1, completedInstanceIds: [] },
    dateKey: getDateKey(today),
  }
}

describe('ledger selectors', () => {
  it('derives balance, lifetime, today, and the seven-day total from transactions', () => {
    const state = stateWith([
      transaction('ad', 20, 0, 'ad-today-1'),
      transaction('ad', 30, 0, 'ad-today-2'),
      transaction('bonus', 10, 0, 'bonus-today'),
      transaction('ad', 40, 1, 'ad-yesterday'),
      transaction('ad', 99, 7, 'ad-outside-week'),
    ])

    expect(selectBalance(state)).toBe(699)
    expect(selectLifetimeEarnings(state)).toBe(1199)
    expect(selectTodayEarnings(state, today)).toBe(60)
    expect(selectAdsWatchedToday(state, today)).toBe(2)
    expect(selectDailyProgress(state, today)).toBe(1)
    expect(selectWeeklyEarnings(state, today)).toBe(100)
    expect(selectWeeklyData(state, today)).toHaveLength(7)
    expect(selectWeeklyData(state, today).slice(-2).map(({ value }) => value)).toEqual([40, 60])
  })

  it('clamps remaining ads at zero even if the ledger exceeds the configured limit', () => {
    const transactions = Array.from({ length: 5 }, (_, index) => (
      transaction('ad', 1, 0, `ad-${index}`)
    ))
    const state = stateWith(transactions)

    expect(selectRemainingAds(state, today)).toBe(0)
  })

  it('derives streak days from consecutive ad days and excludes non-ad rewards', () => {
    const state = stateWith([
      transaction('ad', 10, 0, 'today'),
      transaction('ad', 10, 1, 'yesterday'),
      transaction('ad', 10, 2, 'two-days-ago'),
      transaction('bonus', 50, 3, 'bonus-does-not-extend-streak'),
    ])

    expect(selectStreakDays(state, today)).toBe(3)
    expect(selectStreakTracker(state, today).map(({ day }) => day)).toEqual([
      'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
    ])
    expect(selectStreakTracker(state, today)[0]).toMatchObject({
      isToday: true,
      isComplete: true,
      isPast: false,
    })
  })

  it('marks today incomplete until an ad transaction exists', () => {
    const tracker = selectStreakTracker(stateWith([]), today)
    expect(tracker[0]).toMatchObject({ isToday: true, isComplete: false })
    expect(selectStreakDays(stateWith([]), today)).toBe(0)
  })
})
