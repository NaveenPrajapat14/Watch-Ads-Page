import PropTypes from 'prop-types'
import { useRef } from 'react'
import useCountUp from '../../hooks/useCountUp.js'
import useInView from '../../hooks/useInView.js'
import { formatNumber } from '../../utils/formatters.js'
import styles from './StatCard.module.css'

/** Presents one animated dashboard metric with a colored icon and context. */
function StatCard({ icon: Icon, iconTone, label, value, suffix = '', subText, subTone }) {
  const cardRef = useRef(null)
  const isInView = useInView(cardRef)
  const count = useCountUp(isInView ? value : 0)

  return (
    <article className={styles.card} ref={cardRef}>
      <div className={styles.cardHeader}>
        <span className={`${styles.iconCircle} ${styles[`tone_${iconTone}`]}`}>
          <Icon aria-hidden="true" size={19} strokeWidth={2} />
        </span>
        <span className={styles.label}>{label}</span>
      </div>
      <p className={styles.value}>
        {formatNumber(count)}
        {suffix && <span className={styles.suffix}> {suffix}</span>}
      </p>
      <p className={`${styles.subText} ${styles[`sub_${subTone}`]}`}>{subText}</p>
    </article>
  )
}

StatCard.propTypes = {
  icon: PropTypes.elementType.isRequired,
  iconTone: PropTypes.oneOf(['green', 'gold', 'purple', 'blue']).isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.number.isRequired,
  suffix: PropTypes.string,
  subText: PropTypes.string.isRequired,
  subTone: PropTypes.oneOf(['positive', 'neutral', 'cta']).isRequired,
}

export default StatCard
