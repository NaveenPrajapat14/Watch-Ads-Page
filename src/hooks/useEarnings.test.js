import { describe, expect, it } from 'vitest'
import { earningsReducer } from './useEarnings.js'
import {
  getDateKey,
  selectBalance,
  selectRemainingAds,
  selectStreakDays,
  selectStreakMilestones,
  STREAK_MILESTONES,
} from '../utils/selectors.js'
import { getStreakData } from '../utils/streak.js'
import { getBonusRewards, getClaimableBonusCount } from '../utils/bonusRewards.js'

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
    meta: { watchedMs: 30000, duration: 30, adStatus: 'watching' },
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

  it('rejects ad transactions without a full verified watch', () => {
    const state = makeState()
    const rejected = earningsReducer(state, {
      type: 'ADD_REWARD',
      transaction: {
        ...adTransaction(0, 'too-short-ad'),
        meta: { watchedMs: 29499, duration: 30, adStatus: 'watching' },
      },
    })

    expect(rejected).toBe(state)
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

  it('claims an eligible milestone once and rejects premature claims', () => {
    const state = makeState({
      transactions: [adTransaction(0), adTransaction(1, 'ad-one'), adTransaction(2, 'ad-two')],
    })
    const cycleId = getStreakData(state).streakStartDate
    const milestone = STREAK_MILESTONES.find((item) => item.days === 3)
    const action = {
      type: 'ADD_REWARD',
      transaction: {
        id: `streak-${cycleId}-3`,
        type: 'streak',
        title: milestone.title,
        amount: milestone.amount,
        timestamp: new Date().toISOString(),
        status: 'credited',
        refId: `${cycleId}:3`,
      },
    }
    const claimed = earningsReducer(state, action)

    expect(selectStreakDays(state)).toBe(3)
    expect(claimed.transactions).toHaveLength(4)
    expect(selectBalance(claimed)).toBe(selectBalance(state) + 20)
    expect(selectStreakMilestones(claimed).find((item) => item.days === 3).status).toBe('claimed')
    expect(earningsReducer(claimed, action)).toBe(claimed)
    expect(earningsReducer(makeState(), action).transactions).toHaveLength(0)
  })

  it('keeps the Day 7 reward exclusive to the streak card and credits it once', () => {
    const state = makeState({
      transactions: Array.from({ length: 7 }, (_, index) => adTransaction(index, `streak-ad-${index}`)),
    })
    const cycleId = getStreakData(state).streakStartDate
    const daySeven = STREAK_MILESTONES.find((item) => item.days === 7)
    const transaction = {
      id: `streak-${cycleId}-7`,
      type: 'streak',
      title: daySeven.title,
      amount: daySeven.amount,
      timestamp: new Date().toISOString(),
      status: 'credited',
      refId: `${cycleId}:7`,
    }
    const claimed = earningsReducer(state, { type: 'ADD_REWARD', transaction })
    const duplicate = earningsReducer(claimed, {
      type: 'ADD_REWARD',
      transaction: { ...transaction, id: 'duplicate-day-seven' },
    })
    const bonusRewards = getBonusRewards({
      adsWatchedToday: 7,
      claimedBonusIds: [],
      dailyGoal: 150,
      streak: { days: 7 },
      todayEarnings: 200,
    })

    expect(bonusRewards.map((bonus) => bonus.id)).not.toContain('streak-7-day')
    expect(getClaimableBonusCount({
      adsWatchedToday: 7,
      claimedBonusIds: [],
      dailyGoal: 150,
      streak: { days: 7 },
      todayEarnings: 200,
    })).toBe(bonusRewards.filter((bonus) => bonus.status === 'Eligible').length)
    expect(earningsReducer(state, {
      type: 'CLAIM_BONUS',
      bonusId: 'streak-7-day',
      claimId: 'streak-7-day:today',
      transaction: {
        id: 'duplicate-bonus',
        type: 'bonus',
        title: '7-Day Streak',
        amount: 50,
        timestamp: new Date().toISOString(),
        refId: 'streak-7-day:today',
      },
    })).toBe(state)
    expect(claimed.transactions).toHaveLength(8)
    expect(selectBalance(claimed)).toBe(selectBalance(state) + 50)
    expect(selectBalance(claimed)).toBe(
      claimed.openingBalance + claimed.transactions.reduce((total, item) => total + item.amount, 0),
    )
    expect(duplicate).toBe(claimed)
  })

  it('allows a previously earned milestone again in a new streak cycle', () => {
    const state = makeState({
      transactions: [
        adTransaction(10, 'old-cycle-day-3'),
        adTransaction(11, 'old-cycle-day-2'),
        adTransaction(12, 'old-cycle-day-1'),
        {
          id: 'old-cycle-streak-3',
          type: 'streak',
          title: '3-Day Streak Reward',
          amount: 20,
          timestamp: new Date().toISOString(),
          refId: '2026-12-01:3',
        },
        adTransaction(0, 'new-cycle-day-3'),
        adTransaction(1, 'new-cycle-day-2'),
        adTransaction(2, 'new-cycle-day-1'),
      ],
    })
    const cycleId = getStreakData(state).streakStartDate
    const transaction = {
      id: `streak-${cycleId}-3`,
      type: 'streak',
      title: '3-Day Streak Reward',
      amount: 20,
      timestamp: new Date().toISOString(),
      refId: `${cycleId}:3`,
    }
    const claimed = earningsReducer(state, { type: 'ADD_REWARD', transaction })

    expect(cycleId).not.toBe('2026-12-01')
    expect(claimed.transactions).toContainEqual(expect.objectContaining({ refId: `${cycleId}:3` }))
    expect(selectStreakMilestones(claimed).find((item) => item.days === 3).status).toBe('claimed')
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
