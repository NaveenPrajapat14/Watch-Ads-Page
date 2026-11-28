import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout.jsx'
import EarningsContext from './context/EarningsContext.jsx'
import { useEarningsState } from './hooks/useEarnings.js'
import WatchAds from './pages/WatchAds.jsx'
import NotFound from './pages/NotFound.jsx'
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
