import { useEffect, useState } from 'react'
import { WifiOff } from 'lucide-react'
import styles from './OfflineBanner.module.css'

/** Notifies users when the browser loses its network connection. */
function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== 'undefined' && !navigator.onLine,
  )

  useEffect(() => {
    const updateNetworkState = () => setIsOffline(!navigator.onLine)
    window.addEventListener('online', updateNetworkState)
    window.addEventListener('offline', updateNetworkState)
    return () => {
      window.removeEventListener('online', updateNetworkState)
      window.removeEventListener('offline', updateNetworkState)
    }
  }, [])

  if (!isOffline) return null

  return (
    <div aria-live="polite" className={styles.banner} role="status">
      <WifiOff aria-hidden="true" size={16} />
      <span>You&apos;re offline. Your demo VE ledger is saved in this browser.</span>
    </div>
  )
}

export default OfflineBanner
