import { useState } from 'react'
import { RotateCcw, Settings as SettingsIcon } from 'lucide-react'
import Toast from '../components/common/Toast.jsx'
import { useEarnings } from '../hooks/useEarnings.js'
import styles from './Settings.module.css'

/** Provides demo-data controls for the local-only rewards ledger. */
function Settings() {
  const { resetDemoData } = useEarnings()
  const [toast, setToast] = useState(null)

  const handleReset = () => {
    resetDemoData()
    setToast({ id: Date.now(), message: 'Demo earnings reset to the original sample data.' })
  }

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <span aria-hidden="true" className={styles.iconCircle}>
          <SettingsIcon size={21} />
        </span>
        <div>
          <span className={styles.eyebrow}>PREFERENCES</span>
          <h2 className={styles.title}>Settings</h2>
        </div>
      </header>

      <section aria-labelledby="demo-data-title" className={styles.card}>
        <div>
          <h3 className={styles.cardTitle} id="demo-data-title">Demo data</h3>
          <p className={styles.description}>
            Reset the local VE ledger, bonus claims, and ad history to the original sample data.
            No account or backend data is affected.
          </p>
        </div>
        <button className={styles.resetButton} onClick={handleReset} type="button">
          <RotateCcw aria-hidden="true" size={16} />
          Reset demo data
        </button>
      </section>
      {toast && <Toast key={toast.id} message={toast.message} onDismiss={() => setToast(null)} />}
    </div>
  )
}

export default Settings
