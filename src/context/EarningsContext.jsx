import { createContext } from 'react'

/** Shares the persistent ledger and its selector-derived values across the app. */
const EarningsContext = createContext(null)

export default EarningsContext
