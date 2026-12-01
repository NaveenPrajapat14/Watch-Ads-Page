import { useCallback, useContext, useMemo, useState } from 'react'
import EarningsContext from '../context/EarningsContext.jsx'
import { recentEarnings as initialRecentEarnings, userSummary } from '../data/dummyData.js'

/** Owns the mutable VE balances and recent reward history for this session. */
export function useEarningsState() {
  const [earnings, setEarnings] = useState(() => ({
    balance: userSummary.balance,
    todayEarnings: userSummary.todayEarnings,
    lifetimeEarnings: userSummary.lifetimeEarnings,
    adsWatchedToday: userSummary.adsWatchedToday,
    completedAds: userSummary.completedAds,
    weeklyEarnings: userSummary.weeklyEarnings,
    dailyGoal: userSummary.dailyGoal,
    recentEarnings: initialRecentEarnings.map((earning) => ({ ...earning })),
  }))

  const addReward = useCallback((ad) => {
    setEarnings((current) => ({
      ...current,
      balance: current.balance + ad.reward,
      todayEarnings: current.todayEarnings + ad.reward,
      lifetimeEarnings: current.lifetimeEarnings + ad.reward,
      adsWatchedToday: current.adsWatchedToday + 1,
      completedAds: current.completedAds + 1,
      weeklyEarnings: current.weeklyEarnings + ad.reward,
      recentEarnings: [
        {
          id: `earning-${ad.id}-${Date.now()}`,
          title: ad.title,
          reward: ad.reward,
          timeAgo: 'Just now',
        },
        ...current.recentEarnings,
      ].slice(0, 5),
    }))
  }, [])

  const withdrawBalance = useCallback(() => {
    setEarnings((current) => ({ ...current, balance: 0 }))
  }, [])

  return useMemo(
    () => ({ ...earnings, addReward, withdrawBalance }),
    [earnings, addReward, withdrawBalance],
  )
}

/** Reads the app-wide earnings state, throwing if the provider is missing. */
export function useEarnings() {
  const earnings = useContext(EarningsContext)
  if (!earnings) {
    throw new Error('useEarnings must be used within the earnings context provider.')
  }
  return earnings
}
