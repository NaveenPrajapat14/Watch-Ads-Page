import {
  adDriveEz,
  adFinverse,
  adMelody,
  adSafenet,
  adShopjoy,
  adStridex,
  stepEarn,
  stepWatch,
  stepWithdraw,
} from '../assets/index.js'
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

/** Sample notification items linked to relevant in-app pages. */
export const notifications = [
  {
    id: 'notification-finverse',
    title: 'Reward earned',
    message: '38 VEs from FinVerse Pro were added to your wallet.',
    time: '16 minutes ago',
    route: ROUTES.history,
    unread: true,
  },
  {
    id: 'notification-streak',
    title: 'Your streak is active',
    message: 'You are on a 7-day earning streak. Keep it going!',
    time: 'Today',
    route: ROUTES.watchAds,
    unread: false,
  },
  {
    id: 'notification-bonus',
    title: 'Bonus rewards are waiting',
    message: 'Explore upcoming special offers and earn more VEs.',
    time: 'Today',
    route: ROUTES.watchAdBonus,
    unread: false,
  },
]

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
    image: adFinverse,
    imageAlt: 'FinVerse Pro finance dashboard displayed on a glowing smartphone',
    imageWidth: 768,
    imageHeight: 768,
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
    image: adStridex,
    imageAlt: 'Neon green StrideX athletic sneaker',
    imageWidth: 768,
    imageHeight: 768,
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
    image: adMelody,
    imageAlt: 'Black and orange Melody Beats headphones',
    imageWidth: 768,
    imageHeight: 768,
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
    image: adDriveEz,
    imageAlt: 'Silver DriveEZ sedan render',
    imageWidth: 1152,
    imageHeight: 768,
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
    image: adSafenet,
    imageAlt: 'Blue and green SafeNet VPN shield with a checkmark',
    imageWidth: 768,
    imageHeight: 768,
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
    image: adShopjoy,
    imageAlt: 'Purple 3D gift box with a golden bow for ShopJoy',
    imageWidth: 768,
    imageHeight: 768,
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
    image: stepWatch,
    imageAlt: 'Purple play button surrounded by gold sparks',
    imageWidth: 768,
    imageHeight: 768,
  },
  {
    id: 'earn',
    title: 'Earn',
    description: 'Earn VEs instantly after completing the ad.',
    image: stepEarn,
    imageAlt: 'Golden VE coin with a rising purple arrow',
    imageWidth: 768,
    imageHeight: 768,
  },
  {
    id: 'withdraw',
    title: 'Withdraw',
    description: 'Convert your VEs to real cash and withdraw to your bank.',
    image: stepWithdraw,
    imageAlt: 'VE coins and cash-out withdrawal illustration',
    imageWidth: 768,
    imageHeight: 768,
  },
]

/** Copy and destination for the limited-time bonus rewards promotion. */
export const bonusBanner = {
  title: 'Bonus Rewards Available!',
  text: 'Complete special offers and earn extra VEs.',
  cta: 'Claim Bonus',
  route: ROUTES.watchAdBonus,
}
