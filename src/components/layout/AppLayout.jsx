import { useCallback, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import ErrorBoundary from '../common/ErrorBoundary.jsx'
import OfflineBanner from '../common/OfflineBanner.jsx'
import Sidebar from './Sidebar.jsx'
import Topbar from './Topbar.jsx'
import styles from './AppLayout.module.css'

/** Composes the responsive navigation shell and nested page content. */
function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const menuButtonRef = useRef(null)
  const { pathname } = useLocation()
  const openSidebar = useCallback(() => setSidebarOpen(true), [])
  const closeSidebar = useCallback(() => {
    setSidebarOpen(false)
    if (window.matchMedia('(max-width: 1023px)').matches) {
      window.requestAnimationFrame(() => menuButtonRef.current?.focus())
    }
  }, [])

  return (
    <>
      <a className={styles.skipLink} href="#main-content">Skip to main content</a>
      <div className={styles.appShell}>
        <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
        {sidebarOpen && (
          <button
            aria-hidden="true"
            className={styles.backdrop}
            onClick={closeSidebar}
            tabIndex={-1}
            type="button"
          />
        )}
        <div className={styles.workspace} inert={sidebarOpen}>
          <OfflineBanner />
          <Topbar isMenuOpen={sidebarOpen} menuButtonRef={menuButtonRef} onMenuClick={openSidebar} />
          <main className={styles.main} id="main-content" tabIndex={-1}>
            <div className={styles.pageContent}>
              <ErrorBoundary key={pathname}>
                <Outlet />
              </ErrorBoundary>
            </div>
          </main>
        </div>
      </div>
    </>
  )
}

export default AppLayout
