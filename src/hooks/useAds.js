import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ads as initialAds } from '../data/dummyData.js'
import useCountdown from './useCountdown.js'
import { AUTO_REFRESH_SECONDS, SKELETON_DELAY_MS } from '../utils/constants.js'

/** Owns ad availability, demo-watch status, loading, and auto-refresh state. */
function useAds({ pauseRefresh = false } = {}) {
  const [ads, setAds] = useState(() => {
    // Keep this query flag as a preview helper for the no-ads state.
    const emptyPreview = typeof window !== 'undefined'
      && new URLSearchParams(window.location.search).get('ads') === 'empty'
    return emptyPreview ? [] : initialAds.map((ad) => ({ ...ad }))
  })
  const [isLoading, setIsLoading] = useState(true)
  const [activeAdId, setActiveAdId] = useState(null)
  const activeAdIdRef = useRef(null)
  const loadingTimerRef = useRef(null)
  const refreshCallbackRef = useRef(() => {})
  const runAutoRefresh = useCallback(() => refreshCallbackRef.current(), [])
  const { timeLeft: refreshSeconds, reset: resetCountdown, pause, resume } = useCountdown(
    AUTO_REFRESH_SECONDS,
    runAutoRefresh,
  )

  const refresh = useCallback(() => {
    if (activeAdIdRef.current) return

    window.clearTimeout(loadingTimerRef.current)
    setIsLoading(true)
    setAds((currentAds) => currentAds.map((ad) => (
      ad.status === 'completed' ? ad : { ...ad, status: 'available' }
    )))
    resetCountdown(AUTO_REFRESH_SECONDS)
    loadingTimerRef.current = window.setTimeout(() => {
      setIsLoading(false)
      loadingTimerRef.current = null
    }, SKELETON_DELAY_MS)
  }, [resetCountdown])

  useEffect(() => {
    refreshCallbackRef.current = refresh
  }, [refresh])

  useEffect(() => {
    loadingTimerRef.current = window.setTimeout(() => {
      setIsLoading(false)
      loadingTimerRef.current = null
    }, SKELETON_DELAY_MS)

    return () => window.clearTimeout(loadingTimerRef.current)
  }, [])

  useEffect(() => {
    if (isLoading || activeAdId || pauseRefresh) pause()
    else resume()
  }, [activeAdId, isLoading, pause, pauseRefresh, resume])

  const startAd = useCallback((id) => {
    const selectedAd = ads.find((ad) => ad.id === id)
    if (activeAdIdRef.current || selectedAd?.status !== 'available') return

    activeAdIdRef.current = id
    setActiveAdId(id)
    setAds((currentAds) => currentAds.map((ad) => {
      if (ad.id === id) return { ...ad, status: 'watching' }
      if (ad.status === 'available') return { ...ad, status: 'disabled' }
      return ad
    }))
  }, [ads])

  const completeAd = useCallback((id) => {
    if (activeAdIdRef.current !== id) return

    activeAdIdRef.current = null
    setAds((currentAds) => currentAds.map((ad) => {
      if (ad.id === id) return { ...ad, status: 'completed' }
      if (ad.status === 'disabled') return { ...ad, status: 'available' }
      return ad
    }))
    setActiveAdId(null)
  }, [])

  const cancelAd = useCallback((id) => {
    if (activeAdIdRef.current !== id) return

    activeAdIdRef.current = null
    setAds((currentAds) => currentAds.map((ad) => (
      ad.id === id || ad.status === 'disabled'
        ? { ...ad, status: 'available' }
        : ad
    )))
    setActiveAdId(null)
  }, [])

  const availableCount = useMemo(
    () => ads.filter((ad) => ad.status === 'available').length,
    [ads],
  )

  return {
    ads,
    isLoading,
    availableCount,
    activeAdId,
    refreshSeconds,
    refresh,
    startAd,
    completeAd,
    cancelAd,
  }
}

export default useAds
