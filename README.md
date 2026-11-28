# VELOOP Rewards - Watch Ads Page

## Project Overview

VELOOP Rewards is a responsive, frontend-only demonstration of a rewards dashboard. Members can explore sponsored advertisements, simulate watching an ad, and see their VE balance and earnings update. All content is realistic dummy data; there is no backend or real cash withdrawal.

## Features

- Rewards hero with daily progress and responsive video illustration
- Live earnings and activity stats with animated counters
- Sponsored ad cards with available, watching, disabled, and completed states
- Timed ad modal, reward summary, confetti celebration, and wallet toast
- Loading skeletons and no-ads / all-watched empty states
- Daily streak tracker, recent earnings, and a responsive weekly earnings chart
- How It Works explainer and bonus rewards banner
- Responsive layout, keyboard support, reduced-motion handling, and light/dark-ready design tokens

## Technology Stack

- React and Vite
- Bootstrap 5 grid utilities
- CSS Modules
- React Icons and Lucide React
- React Router
- canvas-confetti

## Folder Structure

```text
src/
├── App.jsx
├── App.module.css
├── main.jsx
├── components/
│   ├── common/
│   │   ├── ScrollReveal.jsx
│   │   ├── ScrollReveal.module.css
│   │   ├── Toast.jsx
│   │   └── Toast.module.css
│   ├── layout/
│   │   ├── AppLayout.jsx
│   │   ├── AppLayout.module.css
│   │   ├── Sidebar.jsx
│   │   ├── Sidebar.module.css
│   │   ├── Topbar.jsx
│   │   └── Topbar.module.css
│   └── watchAds/
│       ├── AdCard.jsx
│       ├── AdCard.module.css
│       ├── AdModal.jsx
│       ├── AdModal.module.css
│       ├── AdSkeleton.jsx
│       ├── AdSkeleton.module.css
│       ├── AdsSection.jsx
│       ├── AdsSection.module.css
│       ├── BonusBanner.jsx
│       ├── BonusBanner.module.css
│       ├── DailyStreak.jsx
│       ├── DailyStreak.module.css
│       ├── EmptyState.jsx
│       ├── EmptyState.module.css
│       ├── HeroSection.jsx
│       ├── HeroSection.module.css
│       ├── HowItWorks.jsx
│       ├── HowItWorks.module.css
│       ├── InfoBanner.jsx
│       ├── InfoBanner.module.css
│       ├── InsightsRow.jsx
│       ├── InsightsRow.module.css
│       ├── ProgressBar.jsx
│       ├── ProgressBar.module.css
│       ├── RecentEarnings.jsx
│       ├── RecentEarnings.module.css
│       ├── RewardSuccess.jsx
│       ├── RewardSuccess.module.css
│       ├── StatCard.jsx
│       ├── StatCard.module.css
│       ├── StatsGrid.jsx
│       ├── StatsGrid.module.css
│       ├── WatchButton.jsx
│       ├── WatchButton.module.css
│       ├── WeeklyEarningsChart.jsx
│       └── WeeklyEarningsChart.module.css
├── context/
│   └── EarningsContext.jsx
├── data/
│   └── dummyData.js
├── hooks/
│   ├── useAds.js
│   ├── useBodyScrollLock.js
│   ├── useCountUp.js
│   ├── useCountdown.js
│   ├── useEarnings.js
│   └── useInView.js
├── pages/
│   ├── NotFound.jsx
│   ├── NotFound.module.css
│   ├── WatchAdBonus.jsx
│   ├── WatchAdBonus.module.css
│   ├── WatchAds.jsx
│   └── WatchAds.module.css
├── styles/
│   ├── global.css
│   └── variables.css
└── utils/
    ├── adIcons.js
    ├── constants.js
    └── formatters.js
```

## Installation Guide

```bash
git clone <repository-url>
cd Veloop
npm install
```

## Running the Project

```bash
npm run dev       # Start the Vite development server
npm run build     # Create a production build
npm run preview   # Serve the production build locally
npm run lint      # Run Oxlint
```

## Design Decisions

Design tokens centralize color, spacing, radius, and shadow choices so the interface can be themed consistently. CSS Modules keep component styles scoped, while lightweight SVG and CSS charts avoid an additional chart dependency. The ad timer, focus management, reduced-motion support, loading states, and clear reward confirmation make the demo understandable and accessible without a backend.

## Screenshots

Add screenshots under `docs/screenshots/`:

- `docs/screenshots/watch-ads-desktop.png`
- `docs/screenshots/watch-ads-mobile.png`

## Live Demo

[Add Vercel/Netlify link here]

## Author Information

- Name: [Your Name]
- GitHub: [Your GitHub profile]
- LinkedIn: [Your LinkedIn profile]
- Email: [Your email]
