import { ROUTES } from '../utils/constants.js'

/** Summary values shown across the rewards dashboard. */
export const userSummary = {
  name: 'SM',
  balance: 2450,
  todayEarnings: 96,
  dailyGoal: 150,
  lifetimeEarnings: 12450,
  adsWatchedToday: 5,
  remainingAds: 7,
  totalAvailableAds: 12,
  completedAds: 5,
  weeklyEarnings: 1260,
  streakDays: 7,
}

/** Relative performance indicators for earnings and ad activity. */
export const statsTrends = {
  todayVsYesterday: 12,
  adsVsYesterday: 2,
  weeklyVsLastWeek: 18,
}

/** Sample advertisements available for the Watch Ads experience. */
export const ads = [
  {
    id: 'finverse',
    title: 'FinVerse Pro',
    tagline: 'The future of smart finance management.',
    duration: 45,
    reward: 38,
    status: 'available',
    sponsored: true,
    limitedTime: false,
    theme: 'purple',
    icon: 'Smartphone',
  },
  {
    id: 'stridex',
    title: 'StrideX',
    tagline: 'Step up your game with ultimate comfort.',
    duration: 30,
    reward: 25,
    status: 'available',
    sponsored: true,
    limitedTime: false,
    theme: 'green',
    icon: 'Footprints',
  },
  {
    id: 'melody-beats',
    title: 'Melody Beats',
    tagline: 'Feel every beat. Anytime. Anywhere.',
    duration: 60,
    reward: 50,
    status: 'available',
    sponsored: true,
    limitedTime: true,
    theme: 'orange',
    icon: 'Headphones',
  },
  {
    id: 'driveez',
    title: 'DriveEZ',
    tagline: 'Book rides easier than ever before.',
    duration: 40,
    reward: 20,
    status: 'available',
    sponsored: true,
    limitedTime: false,
    theme: 'blue',
    icon: 'Car',
  },
  {
    id: 'safenet',
    title: 'SafeNet VPN',
    tagline: 'Secure. Private. Lightning fast.',
    duration: 30,
    reward: 18,
    status: 'available',
    sponsored: true,
    limitedTime: false,
    theme: 'teal',
    icon: 'ShieldCheck',
  },
  {
    id: 'shopjoy',
    title: 'ShopJoy',
    tagline: 'Best deals. Big savings. Just for you.',
    duration: 25,
    reward: 15,
    status: 'available',
    sponsored: true,
    limitedTime: false,
    theme: 'violet',
    icon: 'Gift',
  },
]

/** Latest sample VE rewards with human-readable relative timestamps. */
export const recentEarnings = [
  { id: 'earning-finverse', title: 'FinVerse Pro', reward: 38, timeAgo: '16 mins ago' },
  { id: 'earning-stridex', title: 'StrideX', reward: 25, timeAgo: '1 hour ago' },
  { id: 'earning-driveez', title: 'DriveEZ', reward: 20, timeAgo: '2 hours ago' },
  { id: 'earning-melody', title: 'Melody Beats', reward: 50, timeAgo: 'Yesterday' },
  { id: 'earning-safenet', title: 'SafeNet VPN', reward: 18, timeAgo: 'Yesterday' },
]

/** Sample daily earnings for the current week, totaling 1,260 VEs. */
export const weeklyData = [
  { day: 'Mon', value: 120 },
  { day: 'Tue', value: 160 },
  { day: 'Wed', value: 140 },
  { day: 'Thu', value: 185 },
  { day: 'Fri', value: 150 },
  { day: 'Sat', value: 225 },
  { day: 'Sun', value: 280 },
]

/** Current 7-day streak and completion state for each weekday. */
export const streakData = {
  days: 7,
  todayIndex: 6,
  completed: [true, true, true, true, true, true, false],
}

/** Steps explaining how members earn and withdraw their VE rewards. */
export const howItWorksSteps = [
  {
    id: 'watch',
    title: 'Watch',
    description: 'Watch short ads and complete the timer.',
    icon: 'Play',
  },
  {
    id: 'earn',
    title: 'Earn',
    description: 'Earn VEs instantly after completing the ad.',
    icon: 'Coins',
  },
  {
    id: 'withdraw',
    title: 'Withdraw',
    description: 'Convert your VEs to real cash and withdraw to your bank.',
    icon: 'Banknote',
  },
]

/** Copy and destination for the limited-time bonus rewards promotion. */
export const bonusBanner = {
  title: 'Bonus Rewards Available!',
  text: 'Complete special offers and earn extra VEs.',
  cta: 'Claim Bonus',
  route: ROUTES.watchAdBonus,
}
