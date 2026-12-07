import { useCallback, useEffect, useRef, useState } from 'react'
import AdModal from '../components/watchAds/AdModal.jsx'
import BonusBanner from '../components/watchAds/BonusBanner.jsx'
import HowItWorks from '../components/watchAds/HowItWorks.jsx'
import InsightsRow from '../components/watchAds/InsightsRow.jsx'
import Toast from '../components/common/Toast.jsx'
import ScrollReveal from '../components/common/ScrollReveal.jsx'
import HeroSection from '../components/watchAds/HeroSection.jsx'
import InfoBanner from '../components/watchAds/InfoBanner.jsx'
import StatsGrid from '../components/watchAds/StatsGrid.jsx'
import AdsSection from '../components/watchAds/AdsSection.jsx'
import { useEarnings } from '../hooks/useEarnings.js'
import useAds from '../hooks/useAds.js'
import { creditAdReward } from '../utils/creditAdReward.js'
import styles from './WatchAds.module.css'

/** Composes the dashboard sections and coordinates ad reward state. */
function WatchAds() {
  const [selectedAd, setSelectedAd] = useState(null)
  const [toast, setToast] = useState(null)
  const {
    balance,
    todayEarnings,
    lifetimeEarnings,
    adsWatchedToday,
    remainingAds,
    dailyAdLimit,
    dailyProgress,
    dailyGoal,
    adBatch,
    dateKey,
    addReward,
    setAdBatchId,
  } = useEarnings()
  const {
    ads,
    isLoading,
    loadError,
    availableCount,
    activeAdId,
    refreshSeconds,
    refresh,
    startAd,
    completeAd,
    cancelAd,
  } = useAds({
    batchId: adBatch.batchId,
    completedInstanceIds: adBatch.completedInstanceIds,
    dateKey,
    onBatchChange: setAdBatchId,
    pauseRefresh: Boolean(selectedAd),
    remainingAds,
  })
  const adsRef = useRef(ads)
  useEffect(() => {
    adsRef.current = ads
  }, [ads])

  const handleWatch = useCallback((id) => {
    const ad = adsRef.current.find((candidate) => (
      candidate.instanceId === id && candidate.status === 'available'
    ))
    if (ad) setSelectedAd(ad)
  }, [])

  const handleModalStart = useCallback((id) => startAd(id), [startAd])
  const handleRewardComplete = useCallback(async (ad) => {
    await creditAdReward(ad, addReward)
    completeAd(ad.instanceId)
    setToast({ id: Date.now(), message: `+${ad.reward} VEs added to your wallet` })
  }, [addReward, completeAd])
  const handleCreditError = useCallback((error, retry) => {
    console.error('[VELOOP] Ad reward credit failed.', error)
    setToast({
      id: Date.now(),
      message: 'Reward credit failed. Retry without watching the ad again.',
      variant: 'error',
      actionLabel: 'Retry',
      onAction: () => {
        setToast(null)
        retry()
      },
    })
  }, [])
  const handleLeave = useCallback((ad) => cancelAd(ad.instanceId), [cancelAd])
  const handleModalClose = useCallback(() => {
    setSelectedAd(null)
  }, [])
  const handleRetryStart = useCallback(() => setToast(null), [])
  const handleWatchNext = useCallback(() => {
    const nextAd = adsRef.current.find((ad) => ad.status === 'available')
    if (nextAd) setSelectedAd(nextAd)
  }, [])
  const dismissToast = useCallback(() => setToast(null), [])

  return (
    <div className={styles.page}>
      <ScrollReveal>
        <HeroSection
          dailyGoal={dailyGoal}
          dailyProgress={dailyProgress}
          remainingAds={remainingAds}
          todayEarnings={todayEarnings}
        />
      </ScrollReveal>
      <ScrollReveal>
        <StatsGrid
          adsWatchedToday={adsWatchedToday}
          lifetimeEarnings={lifetimeEarnings}
          remainingAds={remainingAds}
          dailyProgress={dailyProgress}
          todayEarnings={todayEarnings}
        />
      </ScrollReveal>
      <ScrollReveal>
        <InfoBanner />
      </ScrollReveal>
      <ScrollReveal>
        <AdsSection
          activeAdId={activeAdId}
          ads={ads}
          adsWatchedToday={adsWatchedToday}
          availableCount={availableCount}
          dailyAdLimit={dailyAdLimit}
          isLoading={isLoading}
          loadError={loadError}
          onWatch={handleWatch}
          remainingAds={remainingAds}
          refresh={refresh}
          refreshSeconds={refreshSeconds}
        />
      </ScrollReveal>
      {/* Keep the bonus offer after the ad grid so it does not push available ads down. */}
      <ScrollReveal>
        <BonusBanner />
      </ScrollReveal>
      <ScrollReveal>
        <InsightsRow />
      </ScrollReveal>
      <ScrollReveal>
        <HowItWorks />
      </ScrollReveal>
      {selectedAd && (
        <AdModal
          key={selectedAd.instanceId}
          ad={selectedAd}
          balance={balance}
          dailyGoal={dailyGoal}
          isOpen
          onClose={handleModalClose}
          onComplete={handleRewardComplete}
          onCreditError={handleCreditError}
          onLeave={handleLeave}
          onRetryStart={handleRetryStart}
          onStart={handleModalStart}
          onWatchNext={handleWatchNext}
          canWatchNext={availableCount > 0}
          remainingAds={remainingAds}
          todayEarnings={todayEarnings}
        />
      )}
      {toast && (
        <Toast
          key={toast.id}
          actionLabel={toast.actionLabel}
          message={toast.message}
          onAction={toast.onAction}
          onDismiss={dismissToast}
          variant={toast.variant}
        />
      )}
    </div>
  )
}

export default WatchAds
