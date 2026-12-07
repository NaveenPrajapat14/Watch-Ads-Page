import { getDateKey } from './selectors.js'

const streakBonusClaimId = 'bonus:streak-7-day'

/** Returns the shared bonus definitions, eligibility, progress, and claim state. */
export function getBonusRewards(earnings, today = new Date()) {
  const dateKey = getDateKey(today)
  const dailyClaims = new Set(earnings.claimedBonusIds)
  const oneTimeClaims = new Set(earnings.claimedMilestoneIds)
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
    {
      id: 'streak-7-day',
      title: '7-Day Streak',
      amount: 50,
      eligibility: 'Reach a 7-day streak. This bonus can be claimed once.',
      progress: Math.min(earnings.streak.days, 7),
      goal: 7,
      progressText: `${Math.min(earnings.streak.days, 7)} / 7 days`,
      eligible: earnings.streak.days >= 7,
      onceEver: true,
    },
  ]

  return definitions.map((bonus) => {
    const claimed = bonus.onceEver
      ? oneTimeClaims.has(streakBonusClaimId)
      : dailyClaims.has(`${bonus.id}:${dateKey}`)
    return {
      ...bonus,
      claimId: bonus.onceEver ? streakBonusClaimId : `${bonus.id}:${dateKey}`,
      status: claimed ? 'Claimed' : bonus.eligible ? 'Eligible' : 'Locked',
    }
  })
}

/** Counts bonuses that are currently eligible and have not yet been claimed. */
export function getClaimableBonusCount(earnings, today = new Date()) {
  return getBonusRewards(earnings, today).filter((bonus) => bonus.status === 'Eligible').length
}
