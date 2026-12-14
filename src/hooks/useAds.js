import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ads as initialAds } from '../data/dummyData.js'
import useCountdown from './useCountdown.js'
import { AUTO_REFRESH_SECONDS, SKELETON_DELAY_MS } from '../utils/constants.js'

/** Creates the six ad instances for a batch, restoring today's completed items. */
function createAdBatch(batchId, dateKey, completedInstanceIds) {
  const completed = new Set(completedInstanceIds)
  return initialAds.map((ad) => {
    const instanceId = `${ad.id}-batch-${batchId}`
    return {
      ...ad,
      instanceId,
      status: completed.has(`${instanceId}:${dateKey}`) ? 'completed' : 'available',
    }
  })
}

/** Owns ad availability, daily-limit enforcement, batch loading, and refresh state. */
function useAds({
  pauseRefresh = false,
  remainingAds,
  batchId,
  completedInstanceIds,
  dateKey,
  onBatchChange,
}) {
  const [isEmptyPreview] = useState(() => (
    typeof window !== 'undefined'
      && new URLSearchParams(window.location.search).get('ads') === 'empty'
  ))
  const [batchState, setBatchState] = useState(() => {
    try {
      if (
        typeof window !== 'undefined'
        && new URLSearchParams(window.location.search).get('ads') === 'error'
      ) {
        throw new Error('Ad catalog load failure preview.')
      }
      return {
        batchId,
        dateKey,
        ads: isEmptyPreview ? [] : createAdBatch(batchId, dateKey, completedInstanceIds),
        error: null,
      }
    } catch (error) {
      return { batchId, dateKey, ads: [], error }
    }
  })
  const loadError = batchState.batchId === batchId && batchState.dateKey === dateKey
    ? batchState.error
    : null
  const ads = useMemo(() => (
    batchState.batchId === batchId && batchState.dateKey === dateKey
      ? batchState.error ? [] : batchState.ads
      : isEmptyPreview
        ? []
        : createAdBatch(batchId, dateKey, completedInstanceIds)
  ), [batchId, batchState, completedInstanceIds, dateKey, isEmptyPreview])
  const [isLoading, setIsLoading] = useState(!batchState.error)
  const [activeAdId, setActiveAdId] = useState(null)
  const activeAdIdRef = useRef(null)
  const adsRef = useRef(ads)
  const batchIdRef = useRef(batchId)
  const loadingTimerRef = useRef(null)
  const initialLoadErrorRef = useRef(batchState.error)
  const refreshLockRef = useRef(false)
  const refreshCallbackRef = useRef(() => {})
  const runAutoRefresh = useCallback(() => refreshCallbackRef.current(), [])
  const { timeLeft: refreshSeconds, reset: resetCountdown, pause, resume } = useCountdown(
    AUTO_REFRESH_SECONDS,
    runAutoRefresh,
  )

  const replaceAds = useCallback((nextAds) => {
    adsRef.current = nextAds
    setBatchState({ batchId: batchIdRef.current, dateKey, ads: nextAds, error: null })
  }, [dateKey])

  useEffect(() => {
    batchIdRef.current = batchId
    adsRef.current = ads
  }, [ads, batchId])

  const refresh = useCallback(() => {
    if (activeAdIdRef.current || remainingAds <= 0 || refreshLockRef.current) return

    refreshLockRef.current = true
    window.clearTimeout(loadingTimerRef.current)
    setIsLoading(true)
    try {
      const currentAds = adsRef.current
      if (loadError) {
        replaceAds(isEmptyPreview ? [] : createAdBatch(batchIdRef.current, dateKey, completedInstanceIds))
      } else {
        const batchCompleted = currentAds.length > 0
          && currentAds.every((ad) => ad.status === 'completed')

        if (batchCompleted) {
          const nextBatchId = batchIdRef.current + 1
          batchIdRef.current = nextBatchId
          onBatchChange(nextBatchId)
          replaceAds(isEmptyPreview ? [] : createAdBatch(nextBatchId, dateKey, completedInstanceIds))
        } else {
          replaceAds(currentAds.map((ad) => (
            ad.status === 'completed' ? ad : { ...ad, status: 'available' }
          )))
        }
      }
    } catch (error) {
      console.error('[VELOOP] Could not load the ad batch.', error)
      window.clearTimeout(loadingTimerRef.current)
      loadingTimerRef.current = null
      refreshLockRef.current = false
      setBatchState({ batchId: batchIdRef.current, dateKey, ads: [], error })
      setIsLoading(false)
      return
    }

    resetCountdown(AUTO_REFRESH_SECONDS)
    loadingTimerRef.current = window.setTimeout(() => {
      setIsLoading(false)
      refreshLockRef.current = false
      loadingTimerRef.current = null
    }, SKELETON_DELAY_MS)
  }, [completedInstanceIds, dateKey, isEmptyPreview, loadError, onBatchChange, remainingAds, replaceAds, resetCountdown])

  useEffect(() => {
    refreshCallbackRef.current = refresh
  }, [refresh])

  useEffect(() => {
    if (initialLoadErrorRef.current) {
      console.error('[VELOOP] Could not load the initial ad batch.', initialLoadErrorRef.current)
      return undefined
    }

    loadingTimerRef.current = window.setTimeout(() => {
      setIsLoading(false)
      loadingTimerRef.current = null
    }, SKELETON_DELAY_MS)

    return () => window.clearTimeout(loadingTimerRef.current)
  }, [])

  useEffect(() => {
    if (isLoading || loadError || activeAdId || pauseRefresh || remainingAds <= 0) pause()
    else resume()
  }, [activeAdId, isLoading, loadError, pause, pauseRefresh, remainingAds, resume])

  const startAd = useCallback((instanceId) => {
    const selectedAd = adsRef.current.find((ad) => ad.instanceId === instanceId)
    if (
      activeAdIdRef.current
      || remainingAds <= 0
      || selectedAd?.status !== 'available'
    ) return false

    activeAdIdRef.current = instanceId
    setActiveAdId(instanceId)
    replaceAds(adsRef.current.map((ad) => {
      if (ad.instanceId === instanceId) return { ...ad, status: 'watching' }
      if (ad.status === 'available') return { ...ad, status: 'disabled' }
      return ad
    }))
    return true
  }, [remainingAds, replaceAds])

  const completeAd = useCallback((instanceId) => {
    if (activeAdIdRef.current !== instanceId) return false

    activeAdIdRef.current = null
    replaceAds(adsRef.current.map((ad) => {
      if (ad.instanceId === instanceId) return { ...ad, status: 'completed' }
      if (ad.status === 'disabled') return { ...ad, status: 'available' }
      return ad
    }))
    setActiveAdId(null)
    return true
  }, [replaceAds])

  const cancelAd = useCallback((instanceId) => {
    if (activeAdIdRef.current !== instanceId) return false

    activeAdIdRef.current = null
    replaceAds(adsRef.current.map((ad) => (
      ad.instanceId === instanceId || ad.status === 'disabled'
        ? { ...ad, status: 'available' }
        : ad
    )))
    setActiveAdId(null)
    return true
  }, [replaceAds])

  const isAdWatching = useCallback((instanceId) => (
    adsRef.current.some((ad) => ad.instanceId === instanceId && ad.status === 'watching')
  ), [])

  const availableCount = useMemo(
    () => ads.filter((ad) => ad.status === 'available').length,
    [ads],
  )

  return {
    ads,
    loadError,
    isLoading,
    availableCount,
    activeAdId,
    refreshSeconds,
    refresh,
    startAd,
    completeAd,
    cancelAd,
    isAdWatching,
  }
}

export default useAds
