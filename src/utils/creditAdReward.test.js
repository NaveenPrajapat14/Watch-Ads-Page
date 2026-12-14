import { afterEach, describe, expect, it, vi } from 'vitest'
import { creditAdReward } from './creditAdReward.js'

describe('asynchronous ad credit', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('waits 600ms before crediting a verified ad', async () => {
    vi.useFakeTimers()
    const ad = { id: 'ad-1', duration: 30 }
    const addReward = vi.fn(() => true)
    const isWatching = vi.fn(() => true)

    const credit = creditAdReward(ad, addReward, { watchedMs: 30000, isWatching })
    await vi.advanceTimersByTimeAsync(599)
    expect(addReward).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    await expect(credit).resolves.toBeUndefined()
    expect(addReward).toHaveBeenCalledTimes(1)
    expect(addReward).toHaveBeenCalledWith({
      ...ad,
      status: 'watching',
      watchedMs: 30000,
    })
  })

  it('rejects duplicate credits without a success-shaped fallback', async () => {
    vi.useFakeTimers()
    const addReward = vi.fn(() => false)
    const credit = creditAdReward(
      { id: 'ad-duplicate', duration: 30 },
      addReward,
      { watchedMs: 30000, isWatching: () => true },
    )
    const result = expect(credit).rejects.toThrow('could not be credited')
    await vi.advanceTimersByTimeAsync(600)
    await result
    expect(addReward).toHaveBeenCalledTimes(1)
  })

  it('rejects an incomplete watch before attempting reward credit', async () => {
    const addReward = vi.fn()
    await expect(creditAdReward(
      { id: 'ad-short', duration: 30 },
      addReward,
      { watchedMs: 29499, isWatching: () => true },
    )).rejects.toThrow('required active duration')
    expect(addReward).not.toHaveBeenCalled()
  })

  it('rejects if the ad stops watching before the delayed credit', async () => {
    vi.useFakeTimers()
    const addReward = vi.fn(() => true)
    const credit = creditAdReward(
      { id: 'ad-stopped', duration: 30 },
      addReward,
      { watchedMs: 30000, isWatching: () => false },
    )
    const result = expect(credit).rejects.toThrow('could not be credited')
    await vi.advanceTimersByTimeAsync(600)
    await result
    expect(addReward).not.toHaveBeenCalled()
  })

  it('credits once when completion is triggered twice', async () => {
    vi.useFakeTimers()
    const creditedRefs = new Set()
    const addReward = vi.fn((reward) => {
      if (creditedRefs.has(reward.id)) return false
      creditedRefs.add(reward.id)
      return true
    })
    const ad = { id: 'ad-double-click', duration: 30 }
    const options = { watchedMs: 30000, isWatching: () => true }
    const first = creditAdReward(ad, addReward, options)
    const second = creditAdReward(ad, addReward, options)
    const results = Promise.allSettled([first, second])

    await vi.advanceTimersByTimeAsync(600)
    const settled = await results
    expect(creditedRefs.size).toBe(1)
    expect(settled.filter((result) => result.status === 'fulfilled')).toHaveLength(1)
    expect(settled.filter((result) => result.status === 'rejected')).toHaveLength(1)
  })
})
