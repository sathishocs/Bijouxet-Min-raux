import { useState } from 'react'
import { StoneArt } from './StoneArt'

interface Props {
  imageUrl: string | null
  name: string
  color: string
  category: string
  eager?: boolean
}

/** Real photo when available; falls back to a tinted illustration if missing or failing to load. */
export function ProductImage({ imageUrl, name, color, category, eager }: Props) {
  const [failed, setFailed] = useState(false)
  if (!imageUrl || failed) return <StoneArt category={category} color={color} />
  return (
    <img
      src={imageUrl}
      alt={name}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  )
}
