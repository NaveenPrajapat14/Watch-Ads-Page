import PropTypes from 'prop-types'
import { useRef } from 'react'
import useInView from '../../hooks/useInView.js'
import styles from './ScrollReveal.module.css'

/** Reveals its content once when it first intersects the viewport. */
function ScrollReveal({ children, className = '' }) {
  const revealRef = useRef(null)
  const isInView = useInView(revealRef)

  return (
    <div
      className={`${styles.reveal} ${isInView ? styles.visible : ''} ${className}`.trim()}
      ref={revealRef}
    >
      {children}
    </div>
  )
}

ScrollReveal.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
}

export default ScrollReveal
