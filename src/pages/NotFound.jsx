import { AlertCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../utils/constants.js'
import styles from './NotFound.module.css'

/** Provides a clear fallback when the requested route does not exist. */
function NotFound() {
  return (
    <section aria-labelledby="not-found-title" className={styles.page}>
      <span aria-hidden="true" className={styles.iconCircle}>
        <AlertCircle size={25} />
      </span>
      <h2 className={styles.title} id="not-found-title">Page not found</h2>
      <p className={styles.description}>The page you&apos;re looking for isn&apos;t available.</p>
      <Link className={styles.backLink} to={ROUTES.watchAds}>Go to Watch Ads</Link>
    </section>
  )
}

export default NotFound
