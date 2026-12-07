import PropTypes from 'prop-types'
import { RefreshCw } from 'lucide-react'
import { formatTime } from '../../utils/formatters.js'
import AdCard from './AdCard.jsx'
import AdSkeleton from './AdSkeleton.jsx'
import EmptyState from './EmptyState.jsx'
import styles from './AdsSection.module.css'

/** Renders the ad list, loading and empty states, refresh timer, and controls. */
function AdsSection({
  ads,
  isLoading,
  loadError,
  availableCount,
  adsWatchedToday,
  dailyAdLimit,
  remainingAds,
  refreshSeconds,
  refresh,
  activeAdId,
  onWatch,
}) {
  const allWatched = ads.length > 0 && ads.every((ad) => ad.status === 'completed')
  const visibleAvailableIds = new Set(
    ads
      .filter((ad) => ad.status === 'available')
      .slice(0, remainingAds)
      .map((ad) => ad.instanceId),
  )
  const visibleAds = ads.filter((ad) => (
    ad.status !== 'available' || visibleAvailableIds.has(ad.instanceId)
  ))
  const visibleAvailable = Math.min(availableCount, remainingAds)

  return (
    <section aria-labelledby="available-ads-title" className={styles.section} id="available-ads">
      <div className={styles.header}>
        <div className={styles.heading}>
          <h2 className={styles.title} id="available-ads-title">Available Ads</h2>
          <span className={styles.countBadge}>
            {visibleAvailable} {visibleAvailable === 1 ? 'Ad' : 'Ads'} Available
          </span>
        </div>
        <div className={styles.refreshGroup}>
          <span className={styles.refreshText}>
            Auto refresh in <strong>{formatTime(refreshSeconds)}</strong>
          </span>
          <button
            aria-label="Refresh ads"
            className={styles.refreshButton}
            disabled={isLoading || Boolean(activeAdId) || remainingAds === 0}
            onClick={refresh}
            type="button"
          >
            <RefreshCw aria-hidden="true" className={isLoading ? styles.spinning : ''} size={16} />
          </button>
        </div>
        <div className={styles.dailyLimit}>
          <div className={styles.limitCopy}>
            <span className={styles.limitTitle}>Daily Ad Limit</span>
            <span className={styles.limitSummary}>
              {adsWatchedToday} / {dailyAdLimit} watched, {remainingAds} remaining
            </span>
          </div>
          <progress
            aria-label="Daily ad limit progress"
            className={styles.limitProgress}
            max={dailyAdLimit}
            value={adsWatchedToday}
          />
        </div>
      </div>

      <div aria-busy={isLoading} aria-live="polite">
        {remainingAds === 0 ? (
          <EmptyState onRefresh={refresh} variant="dailyLimit" />
        ) : loadError ? (
          <EmptyState onRefresh={refresh} variant="loadError" />
        ) : isLoading ? (
          <div className={styles.grid}>
            {Array.from({ length: 6 }, (_, index) => <AdSkeleton key={`skeleton-${index}`} />)}
          </div>
        ) : ads.length === 0 ? (
          <EmptyState onRefresh={refresh} variant="noAds" />
        ) : (
          <>
            {allWatched && <EmptyState onRefresh={refresh} variant="allWatched" />}
            <div className={styles.grid}>
              {visibleAds.map((ad) => <AdCard ad={ad} key={ad.instanceId} onWatch={onWatch} />)}
            </div>
            <p className={styles.footer}>No more ads? Check back later for new advertisements.</p>
          </>
        )}
      </div>
    </section>
  )
}

AdsSection.propTypes = {
  ads: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    instanceId: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    tagline: PropTypes.string.isRequired,
    duration: PropTypes.number.isRequired,
    reward: PropTypes.number.isRequired,
    status: PropTypes.oneOf(['available', 'watching', 'completed', 'disabled']).isRequired,
    sponsored: PropTypes.bool.isRequired,
    limitedTime: PropTypes.bool.isRequired,
    theme: PropTypes.oneOf(['purple', 'green', 'orange', 'blue', 'teal', 'violet']).isRequired,
    image: PropTypes.string,
    imageAlt: PropTypes.string,
    imageWidth: PropTypes.number,
    imageHeight: PropTypes.number,
  })).isRequired,
  isLoading: PropTypes.bool.isRequired,
  loadError: PropTypes.instanceOf(Error),
  availableCount: PropTypes.number.isRequired,
  adsWatchedToday: PropTypes.number.isRequired,
  dailyAdLimit: PropTypes.number.isRequired,
  remainingAds: PropTypes.number.isRequired,
  refreshSeconds: PropTypes.number.isRequired,
  refresh: PropTypes.func.isRequired,
  activeAdId: PropTypes.string,
  onWatch: PropTypes.func.isRequired,
}

export default AdsSection
