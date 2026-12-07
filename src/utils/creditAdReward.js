/** Simulates the asynchronous reward credit and rejects duplicate or invalid credits. */
export async function creditAdReward(ad, addReward) {
  await new Promise((resolve) => setTimeout(resolve, 600))
  if (!addReward(ad)) {
    throw new Error('The reward could not be credited. It may already exist in the ledger.')
  }
}
