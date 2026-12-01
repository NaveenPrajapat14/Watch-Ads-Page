import PropTypes from 'prop-types'
import { Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../utils/constants.js'
import styles from './ComingSoon.module.css'

/** Provides an intentionally polished destination while a section is in progress. */
function ComingSoon({ title, description }) {
  return (
    <section aria-labelledby="coming-soon-title" className={styles.page}>
      <span aria-hidden="true" className={styles.iconCircle}>
        <Sparkles size={26} />
      </span>
      <span className={styles.eyebrow}>VELOOP REWARDS</span>
      <h2 className={styles.title} id="coming-soon-title">{title}</h2>
      <p className={styles.description}>{description}</p>
      <span className={styles.status}>Coming soon</span>
      <Link className={styles.backLink} to={ROUTES.watchAds}>Back to Watch Ads</Link>
    </section>
  )
}

ComingSoon.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
}

export default ComingSoon
