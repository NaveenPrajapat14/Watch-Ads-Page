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
import styles from './WatchAds.module.css'

/** Composes the dashboard sections and coordinates ad reward state. */
function WatchAds() {
  const [selectedAd, setSelectedAd] = useState(null)
  const [pendingToast, setPendingToast] = useState('')
  const [toast, setToast] = useState(null)
  const {
    balance,
    todayEarnings,
    lifetimeEarnings,
    adsWatchedToday,
    dailyGoal,
    addReward,
  } = useEarnings()
  const {
    ads,
    isLoading,
    availableCount,
    activeAdId,
    refreshSeconds,
    refresh,
    startAd,
    completeAd,
    cancelAd,
  } = useAds({ pauseRefresh: Boolean(selectedAd) })
  const adsRef = useRef(ads)
  useEffect(() => {
    adsRef.current = ads
  }, [ads])

  const handleWatch = useCallback((id) => {
    const ad = adsRef.current.find((candidate) => candidate.id === id && candidate.status === 'available')
    if (ad) setSelectedAd(ad)
  }, [])

  const handleModalStart = useCallback((id) => startAd(id), [startAd])
  const handleRewardComplete = useCallback((ad) => {
    completeAd(ad.id)
    addReward(ad)
    setPendingToast(`+${ad.reward} VEs added to your wallet`)
  }, [addReward, completeAd])
  const handleLeave = useCallback((ad) => cancelAd(ad.id), [cancelAd])
  const handleModalClose = useCallback(() => {
    setSelectedAd(null)
    if (pendingToast) {
      setToast({ id: Date.now(), message: pendingToast })
      setPendingToast('')
    }
  }, [pendingToast])
  const handleWatchNext = useCallback(() => {
    const nextAd = adsRef.current.find((ad) => ad.status === 'available')
    if (nextAd) setSelectedAd(nextAd)
  }, [])
  const dismissToast = useCallback(() => setToast(null), [])

  return (
    <div className={styles.page}>
      <ScrollReveal>
        <HeroSection dailyGoal={dailyGoal} todayEarnings={todayEarnings} />
      </ScrollReveal>
      <ScrollReveal>
        <StatsGrid
          adsWatchedToday={adsWatchedToday}
          availableCount={availableCount}
          dailyGoal={dailyGoal}
          lifetimeEarnings={lifetimeEarnings}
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
          availableCount={availableCount}
          isLoading={isLoading}
          onWatch={handleWatch}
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
          key={selectedAd.id}
          ad={selectedAd}
          balance={balance}
          dailyGoal={dailyGoal}
          isOpen
          onClose={handleModalClose}
          onComplete={handleRewardComplete}
          onLeave={handleLeave}
          onStart={handleModalStart}
          onWatchNext={handleWatchNext}
          remainingAds={availableCount}
          todayEarnings={todayEarnings}
        />
      )}
      {toast && <Toast key={toast.id} message={toast.message} onDismiss={dismissToast} />}
    </div>
  )
}

export default WatchAds
