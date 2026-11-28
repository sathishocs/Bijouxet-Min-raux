import { createContext, useContext } from 'react'
import type { ReactNode } from 'react'
import { useApi } from './api'
import type { Meta } from './api'

// Safe defaults so the shell renders instantly, before /api/meta answers.
const FALLBACK: Meta = {
  categories: [],
  stones: [],
  priceRange: { min: 0, max: 0 },
  shipping: {
    colissimo: { label: 'Colissimo suivi — France', cents: 490, freeFromCents: 6000 },
    europe: { label: 'Colissimo — Europe & Suisse', cents: 990, freeFromCents: 15000 },
    pickup: { label: 'Retrait en magasin', cents: 0, freeFromCents: 0 },
  },
}

const MetaContext = createContext<Meta>(FALLBACK)

export function MetaProvider({ children }: { children: ReactNode }) {
  const { data } = useApi<Meta>('/meta')
  return <MetaContext.Provider value={data ?? FALLBACK}>{children}</MetaContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useMeta = () => useContext(MetaContext)
