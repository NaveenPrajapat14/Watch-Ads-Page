import { createContext } from 'react'

/** Shares the single dummy earnings state between the page and app chrome. */
const EarningsContext = createContext(null)

export default EarningsContext
