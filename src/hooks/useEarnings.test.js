import { describe, expect, it } from 'vitest'
import { earningsReducer } from './useEarnings.js'
import { getDateKey, selectBalance, selectRemainingAds, selectStreakDays } from '../utils/selectors.js'

/** Builds a credited ad transaction relative to the current local date. */
function adTransaction(daysAgo = 0, id = `ad-${daysAgo}`) {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  date.setHours(12, 0, 0, 0)
  return {
    id,
    type: 'ad',
    title: id,
    amount: 25,
    timestamp: date.toISOString(),
    status: 'credited',
    refId: id,
  }
}

/** Creates a reducer state with the demo ledger's required shape. */
function makeState(overrides = {}) {
  return {
    openingBalance: 100,
    openingLifetime: 1000,
    dailyGoal: 150,
    dailyAdLimit: 2,
    transactions: [],
    claimedBonusIds: [],
    claimedMilestoneIds: [],
    streak: { days: 0 },
    adBatch: { batchId: 1, completedInstanceIds: [] },
    dateKey: getDateKey(),
    ...overrides,
  }
}

describe('earnings reducer', () => {
  it('credits one reward and rejects a duplicate refId', () => {
    const state = makeState()
    const reward = adTransaction(0, 'ad-instance-1:today')
    const credited = earningsReducer(state, { type: 'ADD_REWARD', transaction: reward })
    const duplicate = earningsReducer(credited, {
      type: 'ADD_REWARD',
      transaction: { ...reward, id: 'duplicate-id' },
    })

    expect(credited.transactions).toHaveLength(1)
    expect(selectBalance(credited)).toBe(125)
    expect(duplicate).toBe(credited)
  })

  it('enforces the daily ad limit and never reports negative remaining ads', () => {
    const state = makeState({
      transactions: [adTransaction(0, 'ad-one'), adTransaction(0, 'ad-two')],
    })
    const rejected = earningsReducer(state, {
      type: 'ADD_REWARD',
      transaction: adTransaction(0, 'ad-three'),
    })

    expect(rejected).toBe(state)
    expect(selectRemainingAds(state)).toBe(0)
    expect(selectRemainingAds(makeState({
      transactions: Array.from({ length: 4 }, (_, index) => adTransaction(0, `extra-${index}`)),
    }))).toBe(0)
  })

  it('allows each daily bonus claim only once', () => {
    const state = makeState()
    const claimId = `daily-login:${getDateKey()}`
    const action = {
      type: 'CLAIM_BONUS',
      bonusId: 'daily-login',
      claimId,
      transaction: {
        id: 'bonus-daily-login',
        type: 'bonus',
        title: 'Daily Login Bonus',
        amount: 10,
        timestamp: new Date().toISOString(),
        status: 'credited',
        refId: claimId,
      },
    }

    const claimed = earningsReducer(state, action)
    const duplicate = earningsReducer(claimed, action)

    expect(claimed.transactions).toHaveLength(1)
    expect(claimed.claimedBonusIds).toEqual([claimId])
    expect(duplicate).toBe(claimed)
  })

  it('allows an eligible milestone once and rejects premature claims', () => {
    const state = makeState({
      transactions: [adTransaction(0), adTransaction(1, 'ad-one'), adTransaction(2, 'ad-two')],
    })
    const action = {
      type: 'CLAIM_MILESTONE',
      claimId: 'streak-day-3',
      transaction: {
        id: 'streak-day-3',
        type: 'streak',
        title: '3-Day Streak Reward',
        amount: 20,
        timestamp: new Date().toISOString(),
        status: 'credited',
        refId: 'milestone:streak-day-3',
      },
    }
    const claimed = earningsReducer(state, action)

    expect(selectStreakDays(state)).toBe(3)
    expect(claimed.transactions).toHaveLength(4)
    expect(claimed.claimedMilestoneIds).toEqual(['streak-day-3'])
    expect(earningsReducer(claimed, action)).toBe(claimed)
    expect(earningsReducer(makeState(), action).transactions).toHaveLength(0)
  })

  it('prevents the Day 7 bonus and milestone surfaces from crediting the same reward twice', () => {
    const state = makeState({
      transactions: Array.from({ length: 7 }, (_, index) => adTransaction(index, `streak-ad-${index}`)),
    })
    const claimId = 'bonus:streak-7-day'
    const bonusClaimed = earningsReducer(state, {
      type: 'CLAIM_BONUS_ONCE',
      bonusId: 'streak-7-day',
      claimId,
      transaction: {
        id: 'bonus-streak-7-day',
        type: 'bonus',
        title: '7-Day Streak',
        amount: 50,
        timestamp: new Date().toISOString(),
        status: 'credited',
        refId: claimId,
      },
    })
    const milestoneDuplicate = earningsReducer(bonusClaimed, {
      type: 'CLAIM_MILESTONE',
      claimId,
      transaction: {
        id: 'streak-day-7',
        type: 'streak',
        title: '7-Day Streak Reward',
        amount: 50,
        timestamp: new Date().toISOString(),
        status: 'credited',
        refId: claimId,
      },
    })

    expect(bonusClaimed.transactions).toHaveLength(8)
    expect(milestoneDuplicate).toBe(bonusClaimed)
  })

  it('resets date-based counts when the date key advances without deleting history', () => {
    const state = makeState({ transactions: [adTransaction()] })
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const nextDateKey = getDateKey(tomorrow)
    const nextDayState = earningsReducer(state, { type: 'DATE_CHANGED', dateKey: nextDateKey })

    expect(nextDayState.dateKey).toBe(nextDateKey)
    expect(nextDayState.transactions).toHaveLength(1)
    expect(selectRemainingAds(nextDayState, tomorrow)).toBe(2)
  })

  it('keeps balance equal to opening funds plus all ledger credits', () => {
    const state = earningsReducer(makeState(), {
      type: 'ADD_REWARD',
      transaction: {
        ...adTransaction(0, 'integrity-ad'),
        amount: 38,
      },
    })

    expect(selectBalance(state)).toBe(
      state.openingBalance + state.transactions.reduce((total, transaction) => total + transaction.amount, 0),
    )
  })
})
