import { useEffect } from 'react'

const eur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
export const formatPrice = (cents: number) => eur.format(cents / 100)

/** Set the browser tab title for a page. */
export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — BijouxetMinéraux` : 'BijouxetMinéraux — Le bien-être par les minéraux · Bijoux & lithothérapie à Lyon'
  }, [title])
}

export function stockLabel(stock: number, unique: boolean): { text: string; tone: 'in' | 'low' | 'out' } {
  if (stock <= 0) return { text: 'Épuisé', tone: 'out' }
  if (unique) return { text: 'Pièce unique — 1 disponible', tone: 'low' }
  if (stock <= 3) return { text: `Plus que ${stock} en stock`, tone: 'low' }
  return { text: 'En stock', tone: 'in' }
}

/** A "pièce unique" is a one-off natural stone: stock of 1 in the unique-pieces / exceptional categories. */
export const isUniquePiece = (p: { stock: number; category: { slug: string } }) =>
  p.stock === 1 && (p.category.slug === 'galets-pieces-uniques' || p.category.slug === 'pieces-exceptionnelles')
