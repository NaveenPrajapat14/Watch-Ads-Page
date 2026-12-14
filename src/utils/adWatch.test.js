import { describe, expect, it } from 'vitest'
import {
  getActiveWatchMs,
  isAdWatchVerified,
  setAdWatchActive,
  startAdWatch,
} from './adWatch.js'

describe('active ad-watch verification', () => {
  it('accumulates timestamps only while the page is active', () => {
    const started = startAdWatch(1000, true)
    const paused = setAdWatchActive(started, false, 11000)
    const resumed = setAdWatchActive(paused, true, 60000)

    expect(started.startedAt).toBe(1000)
    expect(getActiveWatchMs(resumed, 60000)).toBe(10000)
    expect(getActiveWatchMs(resumed, 70000)).toBe(20000)
  })

  it('accepts the 500ms tolerance and rejects incomplete, hidden, or duplicate watches', () => {
    const verifiedWatch = {
      watchedMs: 29500,
      duration: 30,
      adStatus: 'watching',
      alreadyCredited: false,
    }

    expect(isAdWatchVerified(verifiedWatch)).toBe(true)
    expect(isAdWatchVerified({ ...verifiedWatch, watchedMs: 29499 })).toBe(false)
    expect(isAdWatchVerified({ ...verifiedWatch, adStatus: 'available' })).toBe(false)
    expect(isAdWatchVerified({ ...verifiedWatch, alreadyCredited: true })).toBe(false)

    const started = startAdWatch(0, true)
    const paused = setAdWatchActive(started, false, 10000)
    const resumed = setAdWatchActive(paused, true, 60000)
    expect(isAdWatchVerified({
      ...verifiedWatch,
      watchedMs: getActiveWatchMs(resumed, 60000),
    })).toBe(false)
  })
})
