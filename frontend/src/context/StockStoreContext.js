import { createContext, useContext } from 'react'

export const StockStoreContext = createContext(null)

export function useStock() {
  const context = useContext(StockStoreContext)
  if (!context) {
    throw new Error('useStock must be used within a StockProvider.')
  }
  return context
}
