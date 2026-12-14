import { useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react'
import EarningsContext from '../context/EarningsContext.jsx'
import {
  getDateKey,
  selectAdsWatchedToday,
  selectBalance,
  selectCompletedAds,
  selectDailyProgress,
  selectLifetimeEarnings,
  selectRecentEarnings,
  selectRemainingAds,
  selectTodayEarnings,
  selectWeeklyData,
  selectWeeklyEarnings,
  STREAK_MILESTONES,
} from '../utils/selectors.js'
import { getStreakData } from '../utils/streak.js'
import { isAdWatchVerified } from '../utils/adWatch.js'
import useToday from './useToday.js'

const STORAGE_KEY = 'veloop-watchads-v2'
const LEGACY_STORAGE_KEY = 'veloop-watchads-v1'
const DAILY_GOAL = 150
const DAILY_AD_LIMIT = 12

const seedAdTitles = ['FinVerse Pro', 'StrideX', 'DriveEZ', 'SafeNet VPN', 'ShopJoy', 'Melody Beats']
const seedDailyAmounts = [
  [38, 25, 20, 18, 19],
  [50, 38, 25, 25, 22],
  [38, 25, 20, 18, 39],
  [50, 38, 25, 25, 25, 22],
  [50, 38, 25, 20, 17],
  [50, 50, 38, 25, 20, 20, 22],
  [18, 18, 20, 25, 15],
]
/** Builds an ISO timestamp at a consistent local hour for seeded transactions. */
function timestampDaysAgo(daysAgo, index = 0) {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  if (daysAgo === 0) {
    const hour = Math.max(0, new Date().getHours() - (4 - index))
    date.setHours(hour, new Date().getMinutes(), 0, 0)
  } else {
    date.setHours(9 + index * 2, (index * 7) % 60, 0, 0)
  }
  return date.toISOString()
}

/** Creates several days of deterministic demo history without stored aggregates. */
function createSeedTransactions() {
  return seedDailyAmounts.slice(0, 6).flatMap((amounts, dayIndex) => amounts.map((amount, adIndex) => {
    const timestamp = timestampDaysAgo(6 - dayIndex, adIndex)
    const dateKey = getDateKey(new Date(timestamp))
    const refId = `seed-${dateKey}-${adIndex + 1}`
    return {
      id: refId,
      type: 'ad',
      title: seedAdTitles[(dayIndex + adIndex) % seedAdTitles.length],
      amount,
      timestamp,
      status: 'credited',
      refId,
    }
  }))
}

/** Creates the initial ledger and demo settings. */
function createSeedState() {
  return {
    openingBalance: 1374,
    openingLifetime: 11374,
    dailyGoal: DAILY_GOAL,
    dailyAdLimit: DAILY_AD_LIMIT,
    transactions: createSeedTransactions(),
    claimedBonusIds: [],
    adBatch: { batchId: 1, completedInstanceIds: [] },
    dateKey: getDateKey(),
  }
}

/** Loads the persisted ledger or falls back to the demo seed. */
function createInitialState() {
  const seed = createSeedState()

  if (typeof window === 'undefined') return seed

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    window.localStorage.removeItem(LEGACY_STORAGE_KEY)
    if (!stored) return seed

    const parsed = JSON.parse(stored)
    if (
      typeof parsed.openingBalance !== 'number'
      || typeof parsed.openingLifetime !== 'number'
      || !Array.isArray(parsed.transactions)
      || !Array.isArray(parsed.claimedBonusIds)
      || !parsed.adBatch
    ) {
      throw new Error('Stored VE ledger has an invalid shape.')
    }

    delete parsed.streak
    delete parsed.claimedMilestoneIds
    return {
      ...seed,
      ...parsed,
      dateKey: getDateKey(),
    }
  } catch (error) {
    console.error('[VELOOP] Could not load saved demo earnings; starting with seed data.', error)
    return seed
  }
}

/** Adds a valid transaction and returns the original state when it is rejected. */
function creditTransaction(state, transaction) {
  if (
    !transaction
    || !transaction.id
    || !transaction.refId
    || !['ad', 'bonus', 'streak'].includes(transaction.type)
    || !Number.isFinite(transaction.amount)
    || transaction.amount <= 0
    || state.transactions.some((item) => item.refId === transaction.refId)
  ) {
    return state
  }

  if (
    transaction.type === 'ad'
    && !isAdWatchVerified({
      watchedMs: transaction.meta?.watchedMs,
      duration: transaction.meta?.duration,
      adStatus: transaction.meta?.adStatus,
      alreadyCredited: false,
    })
  ) {
    return state
  }

  if (
    transaction.type === 'ad'
    && selectAdsWatchedToday(state, new Date(transaction.timestamp)) >= state.dailyAdLimit
  ) {
    return state
  }

  return {
    ...state,
    transactions: [{ ...transaction, status: 'credited' }, ...state.transactions],
    adBatch: transaction.type === 'ad'
      ? {
          ...state.adBatch,
          completedInstanceIds: [...new Set([
            ...state.adBatch.completedInstanceIds,
            transaction.refId,
          ])],
        }
      : state.adBatch,
  }
}

/** Checks a bonus's requirements against the current ledger-derived values. */
function isBonusEligible(state, bonusId) {
  switch (bonusId) {
    case 'daily-login':
      return true
    case 'watch-5-ads':
      return selectAdsWatchedToday(state) >= 5
    case 'daily-goal':
      return selectTodayEarnings(state) >= state.dailyGoal
    default:
      return false
  }
}

/** Validates a streak transaction against the reached milestone and active cycle. */
function isMilestoneTransactionEligible(state, transaction) {
  if (!transaction || typeof transaction.refId !== 'string') return false
  const milestone = STREAK_MILESTONES.find((item) => (
    item.days === Number(transaction.refId.split(':').pop())
  ))
  const { streak, streakStartDate } = getStreakData(state)
  return Boolean(
    milestone
    && streak >= milestone.days
    && transaction.title === milestone.title
    && transaction.amount === milestone.amount
    && transaction.refId === `${streakStartDate}:${milestone.days}`,
  )
}

/** Applies ledger mutations while preserving the no-duplicate and daily-limit invariants. */
export function earningsReducer(state, action) {
  switch (action.type) {
    case 'ADD_REWARD':
      if (
        action.transaction?.type === 'streak'
        && !isMilestoneTransactionEligible(state, action.transaction)
      ) return state
      return creditTransaction(state, action.transaction)
    case 'CLAIM_BONUS': {
      if (
        state.claimedBonusIds.includes(action.claimId)
        || !isBonusEligible(state, action.bonusId)
      ) return state
      const nextState = creditTransaction(state, action.transaction)
      return nextState === state
        ? state
        : { ...nextState, claimedBonusIds: [...state.claimedBonusIds, action.claimId] }
    }
    case 'DATE_CHANGED':
      return state.dateKey === action.dateKey ? state : { ...state, dateKey: action.dateKey }
    case 'SET_AD_BATCH':
      return action.batchId > state.adBatch.batchId
        ? { ...state, adBatch: { ...state.adBatch, batchId: action.batchId } }
        : state
    case 'RESET_DEMO':
      return createSeedState()
    default:
      return state
  }
}

/** Owns the persistent ledger and exposes selector-derived earnings values. */
export function useEarningsState() {
  const [state, dispatch] = useReducer(earningsReducer, undefined, createInitialState)
  const stateRef = useRef(state)
  const rewardLocks = useRef(new Set())
  const todayKey = useToday()

  const dispatchLedger = useCallback((action) => {
    const nextState = earningsReducer(stateRef.current, action)
    if (nextState !== stateRef.current) {
      stateRef.current = nextState
      dispatch(action)
    }
    return nextState
  }, [])

  const addReward = useCallback((reward) => {
    if (!reward || typeof reward !== 'object') return false
    const current = stateRef.current
    const dateKey = getDateKey()
    const isStreakReward = reward.type === 'streak'
    const instanceId = reward.instanceId || reward.id
    const refId = isStreakReward ? reward.refId : `${instanceId}:${dateKey}`

    if (
      rewardLocks.current.has(refId)
      || current.transactions.some((transaction) => transaction.refId === refId)
      || (!isStreakReward && selectAdsWatchedToday(current) >= current.dailyAdLimit)
    ) {
      return false
    }

    if (!isStreakReward && !isAdWatchVerified({
      watchedMs: reward.watchedMs,
      duration: reward.duration,
      adStatus: reward.status,
      alreadyCredited: false,
    })) {
      return false
    }

    rewardLocks.current.add(refId)
    const transaction = isStreakReward
      ? reward
      : {
          id: `ad-${refId}`,
          type: 'ad',
          title: reward.title,
          amount: reward.reward,
          timestamp: new Date().toISOString(),
          status: 'credited',
          refId,
          meta: {
            watchedMs: reward.watchedMs,
            duration: reward.duration,
            adStatus: reward.status,
          },
        }
    const nextState = dispatchLedger({ type: 'ADD_REWARD', transaction })
    if (nextState === current) {
      rewardLocks.current.delete(refId)
      return false
    }
    return true
  }, [dispatchLedger])

  const claimBonus = useCallback((bonusId, title, amount) => {
    const dateKey = getDateKey()
    const claimId = `${bonusId}:${dateKey}`
    const transaction = {
      id: `bonus-${claimId}`,
      type: 'bonus',
      title,
      amount,
      timestamp: new Date().toISOString(),
      status: 'credited',
      refId: claimId,
    }
    const previousState = stateRef.current
    return dispatchLedger({
      type: 'CLAIM_BONUS',
      bonusId,
      claimId,
      transaction,
    }) !== previousState
  }, [dispatchLedger])

  const claimMilestone = useCallback((day) => {
    const milestone = STREAK_MILESTONES.find((item) => item.days === day)
    const current = stateRef.current
    const { streak, streakStartDate } = getStreakData(current)
    if (!milestone || streak < day || !streakStartDate) return false

    const transaction = {
      id: `streak-${streakStartDate}-${day}`,
      type: 'streak',
      title: milestone.title,
      amount: milestone.amount,
      timestamp: new Date().toISOString(),
      status: 'credited',
      refId: `${streakStartDate}:${day}`,
    }
    return addReward(transaction)
  }, [addReward])

  const setAdBatchId = useCallback((batchId) => {
    dispatchLedger({ type: 'SET_AD_BATCH', batchId })
  }, [dispatchLedger])

  const resetDemoData = useCallback(() => {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(STORAGE_KEY)
        window.localStorage.removeItem(LEGACY_STORAGE_KEY)
      }
    } catch (error) {
      console.error('[VELOOP] Could not clear the saved demo earnings ledger.', error)
    }
    rewardLocks.current.clear()
    dispatchLedger({ type: 'RESET_DEMO' })
  }, [dispatchLedger])

  useEffect(() => {
    if (stateRef.current.dateKey !== todayKey) {
      dispatchLedger({ type: 'DATE_CHANGED', dateKey: todayKey })
    }
  }, [dispatchLedger, todayKey])

  useEffect(() => {
    if (import.meta.env.DEV) {
      const displayedBalance = selectBalance(state)
      const expectedBalance = state.openingBalance
        + state.transactions.reduce((total, transaction) => total + transaction.amount, 0)
      if (displayedBalance !== expectedBalance) {
        console.error('[VELOOP] Ledger integrity check failed: balance does not match opening balance plus transactions.')
      }
    }
  }, [state])

  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      }
    } catch (error) {
      console.error('[VELOOP] Could not persist the demo earnings ledger.', error)
    }
  }, [state])

  const streakData = getStreakData(state)

  return useMemo(() => ({
    ...state,
    balance: selectBalance(state),
    lifetimeEarnings: selectLifetimeEarnings(state),
    todayEarnings: selectTodayEarnings(state),
    weeklyEarnings: selectWeeklyEarnings(state),
    weeklyData: selectWeeklyData(state),
    adsWatchedToday: selectAdsWatchedToday(state),
    remainingAds: selectRemainingAds(state),
    completedAds: selectCompletedAds(state),
    dailyProgress: selectDailyProgress(state),
    recentEarnings: selectRecentEarnings(state),
    streak: {
      days: streakData.streak,
      streakStartDate: streakData.streakStartDate,
      todayDone: streakData.todayDone,
    },
    addReward,
    claimBonus,
    claimMilestone,
    setAdBatchId,
    resetDemoData,
  }), [state, addReward, claimBonus, claimMilestone, setAdBatchId, resetDemoData, streakData])
}

/** Reads the app-wide earnings state, throwing if the provider is missing. */
export function useEarnings() {
  const earnings = useContext(EarningsContext)
  if (!earnings) {
    throw new Error('useEarnings must be used within the earnings context provider.')
  }
  return earnings
}
