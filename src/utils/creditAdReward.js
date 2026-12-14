import { isAdWatchVerified } from './adWatch.js'

/** Simulates the asynchronous reward credit and rejects duplicate or invalid credits. */
export async function creditAdReward(ad, addReward, { watchedMs, isWatching }) {
  if (!isAdWatchVerified({
    watchedMs,
    duration: ad.duration,
    adStatus: 'watching',
    alreadyCredited: false,
  })) {
    throw new Error('The advertisement was not watched for its required active duration.')
  }

  await new Promise((resolve) => setTimeout(resolve, 600))
  if (!isWatching() || !addReward({ ...ad, status: 'watching', watchedMs })) {
    throw new Error('The reward could not be credited. It may already exist in the ledger.')
  }
}
