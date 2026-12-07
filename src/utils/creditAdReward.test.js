import { afterEach, describe, expect, it, vi } from 'vitest'
import { creditAdReward } from './creditAdReward.js'

describe('asynchronous ad credit', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('waits 600ms before crediting and exposes a failed credit for retry', async () => {
    vi.useFakeTimers()
    const ad = { id: 'ad-1' }
    const addReward = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true)

    const firstAttempt = creditAdReward(ad, addReward)
    const firstResult = expect(firstAttempt).rejects.toThrow('could not be credited')
    await vi.advanceTimersByTimeAsync(599)
    expect(addReward).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    await firstResult

    const retry = creditAdReward(ad, addReward)
    await vi.advanceTimersByTimeAsync(600)
    await expect(retry).resolves.toBeUndefined()
    expect(addReward).toHaveBeenCalledTimes(2)
    expect(addReward).toHaveBeenNthCalledWith(2, ad)
  })
})
