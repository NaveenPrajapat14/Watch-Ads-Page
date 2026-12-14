import { getDateKey } from './selectors.js'

/** Returns the shared bonus definitions, eligibility, progress, and claim state. */
export function getBonusRewards(earnings, today = new Date()) {
  const dateKey = getDateKey(today)
  const dailyClaims = new Set(earnings.claimedBonusIds)
  const definitions = [
    {
      id: 'daily-login',
      title: 'Daily Login Bonus',
      amount: 10,
      eligibility: 'Available to every user once per day.',
      progress: 1,
      goal: 1,
      progressText: 'Daily login ready',
      eligible: true,
    },
    {
      id: 'watch-5-ads',
      title: 'Watch 5 Ads',
      amount: 25,
      eligibility: 'Watch 5 advertisements today.',
      progress: Math.min(earnings.adsWatchedToday, 5),
      goal: 5,
      progressText: `${Math.min(earnings.adsWatchedToday, 5)} / 5 ads watched`,
      eligible: earnings.adsWatchedToday >= 5,
    },
    {
      id: 'daily-goal',
      title: 'Reach Daily Goal',
      amount: 30,
      eligibility: `Earn ${earnings.dailyGoal} VEs today.`,
      progress: Math.min(earnings.todayEarnings, earnings.dailyGoal),
      goal: earnings.dailyGoal,
      progressText: `${Math.min(earnings.todayEarnings, earnings.dailyGoal)} / ${earnings.dailyGoal} VEs`,
      eligible: earnings.todayEarnings >= earnings.dailyGoal,
    },
  ]

  return definitions.map((bonus) => {
    const claimId = `${bonus.id}:${dateKey}`
    const claimed = dailyClaims.has(claimId)
    return {
      ...bonus,
      claimId,
      status: claimed ? 'Claimed' : bonus.eligible ? 'Eligible' : 'Locked',
    }
  })
}

/** Counts bonuses that are currently eligible and have not yet been claimed. */
export function getClaimableBonusCount(earnings, today = new Date()) {
  return getBonusRewards(earnings, today).filter((bonus) => bonus.status === 'Eligible').length
}
