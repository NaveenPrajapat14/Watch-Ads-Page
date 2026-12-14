import { describe, expect, it } from 'vitest'
import { getDateKey, getStreakData } from './streak.js'

const today = new Date(2026, 11, 14, 12)

/** Builds an activity transaction at a local calendar-day offset. */
function transaction(type, daysAgo, id) {
  const date = new Date(today)
  date.setDate(date.getDate() - daysAgo)
  date.setHours(12, 0, 0, 0)
  return {
    id,
    type,
    timestamp: date.toISOString(),
  }
}

describe('ledger-derived streak data', () => {
  it('derives a consecutive streak and cycle start from ad transactions', () => {
    const data = getStreakData({
      transactions: Array.from({ length: 6 }, (_, index) => transaction('ad', index + 1, `ad-${index}`)),
    }, today)

    expect(data.streak).toBe(6)
    expect(data.todayDone).toBe(false)
    expect(data.streakStartDate).toBe('2026-12-08')
  })

  it('keeps a streak alive through today as pending, then includes today after an ad', () => {
    const priorDays = Array.from({ length: 6 }, (_, index) => transaction('ad', index + 1, `prior-${index}`))
    const pending = getStreakData({ transactions: priorDays }, today)
    const completed = getStreakData({
      transactions: [...priorDays, transaction('ad', 0, 'today')],
    }, today)

    expect(pending.streak).toBe(6)
    expect(pending.tracker.filter((day) => day.state === 'completed')).toHaveLength(6)
    expect(pending.tracker[6]).toMatchObject({ dateKey: getDateKey(today), state: 'today-pending' })
    expect(completed).toMatchObject({ streak: 7, todayDone: true, streakStartDate: '2026-12-08' })
    expect(completed.tracker.filter((day) => day.state === 'completed')).toHaveLength(7)
  })

  it('resets after a gap and ignores bonus and streak transactions', () => {
    const data = getStreakData({
      transactions: [
        transaction('ad', 0, 'today-ad'),
        transaction('ad', 2, 'two-days-ago-ad'),
        transaction('bonus', 1, 'yesterday-bonus'),
        transaction('streak', 1, 'yesterday-streak'),
      ],
    }, today)

    expect(data.streak).toBe(1)
    expect(data.activeDays.has('2026-12-13')).toBe(false)
  })

  it('uses a rolling seven-date window with real weekday labels and actual activity', () => {
    const data = getStreakData({
      transactions: [transaction('ad', 0, 'today-ad'), transaction('ad', 6, 'old-ad')],
    }, today)

    expect(data.tracker).toHaveLength(7)
    expect(data.tracker.map((day) => day.shortDay)).toEqual([
      'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon',
    ])
    expect(data.tracker.filter((day) => day.state === 'completed')).toHaveLength(2)
    expect(data.tracker.slice(1, 6).every((day) => day.state === 'missed')).toBe(true)
  })
})
