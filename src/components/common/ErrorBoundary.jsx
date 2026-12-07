import { Component } from 'react'
import PropTypes from 'prop-types'
import { AlertTriangle } from 'lucide-react'
import styles from './ErrorBoundary.module.css'

/** Replaces a failed page with a recoverable, accessible error state. */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
    this.handleRetry = this.handleRetry.bind(this)
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    console.error('[VELOOP] A page failed to render.', error, errorInfo)
  }

  handleRetry() {
    this.setState({ hasError: false })
  }

  render() {
    if (this.state.hasError) {
      return (
        <section aria-labelledby="page-error-title" className={styles.errorState} role="alert">
          <span aria-hidden="true" className={styles.iconCircle}>
            <AlertTriangle size={22} />
          </span>
          <h2 className={styles.title} id="page-error-title">This page couldn&apos;t load</h2>
          <p className={styles.description}>
            Something went wrong while displaying this page. Try again, or reload the page if the problem continues.
          </p>
          <button className={styles.retryButton} onClick={this.handleRetry} type="button">
            Try again
          </button>
        </section>
      )
    }

    return this.props.children
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
}

export default ErrorBoundary
