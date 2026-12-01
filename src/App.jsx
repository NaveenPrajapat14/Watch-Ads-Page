import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout.jsx'
import EarningsContext from './context/EarningsContext.jsx'
import { useEarningsState } from './hooks/useEarnings.js'
import WatchAds from './pages/WatchAds.jsx'
import NotFound from './pages/NotFound.jsx'
import ComingSoon from './pages/ComingSoon.jsx'
import Wallet from './pages/Wallet.jsx'
import { ROUTES } from './utils/constants.js'
import styles from './App.module.css'

const WatchAdBonus = lazy(() => import('./pages/WatchAdBonus.jsx'))

/** Provides app-wide routing inside the shared dashboard layout. */
function App() {
  const earnings = useEarningsState()

  return (
    <BrowserRouter>
      <EarningsContext.Provider value={earnings}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<WatchAds />} />
            <Route path="watch-ads" element={<WatchAds />} />
            <Route
              path={ROUTES.dashboard.slice(1)}
              element={<ComingSoon title="Dashboard" description="Your VELOOP overview is being prepared." />}
            />
            <Route
              path={ROUTES.rewards.slice(1)}
              element={<ComingSoon title="Rewards" description="Explore more ways to turn your VEs into rewards soon." />}
            />
            <Route path={ROUTES.wallet.slice(1)} element={<Wallet />} />
            <Route
              path={ROUTES.history.slice(1)}
              element={<ComingSoon title="Earnings History" description="A complete timeline of your VE activity is coming soon." />}
            />
            <Route
              path={ROUTES.profile.slice(1)}
              element={<ComingSoon title="Your Profile" description="Manage your personal details and linked bank information here soon." />}
            />
            <Route
              path={ROUTES.settings.slice(1)}
              element={<ComingSoon title="Settings" description="Personalize your VELOOP Rewards experience soon." />}
            />
            <Route
              path={ROUTES.help.slice(1)}
              element={<ComingSoon title="Help & Support" description="Guides and support for your VELOOP account are coming soon." />}
            />
            <Route
              path={ROUTES.upgrade.slice(1)}
              element={<ComingSoon title="Go Premium" description="Premium plans and additional earning benefits are coming soon." />}
            />
            <Route
              path={ROUTES.watchAdBonus.slice(1)}
              element={(
                <Suspense fallback={<p className={styles.routeFallback} role="status">Loading bonus rewards…</p>}>
                  <WatchAdBonus />
                </Suspense>
              )}
            />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </EarningsContext.Provider>
    </BrowserRouter>
  )
}

export default App
