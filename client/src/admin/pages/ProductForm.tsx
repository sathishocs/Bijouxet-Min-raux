import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTitle } from '../../lib/format'
import { adminApi, centsToInput, inputToCents, slugPreview, useAdminData } from '../api'
import { Ico } from '../icons'
import { Card, Field, ImageUploader, Loading, PageHead, Switch, TagInput, useUi } from '../ui'
import type { AdminCategory } from './Products'

interface Form {
  name: string; ref: string; slug: string; categoryId: string; stone: string; color: string; origin: string; properties: string[]
  shortDescription: string; description: string; price: string; compareAt: string; stock: string; weightG: string
  images: string[]; featured: boolean; isNew: boolean; active: boolean
}
const EMPTY: Form = {
  name: '', ref: '', slug: '', categoryId: '', stone: '', color: '#a78bfa', origin: '', properties: [], shortDescription: '', description: '',
  price: '', compareAt: '', stock: '1', weightG: '50', images: [], featured: false, isNew: true, active: true,
}

export default function ProductForm() {
  const { id } = useParams()
  const isNew = !id
  const nav = useNavigate()
  const { toast, confirm } = useUi()
  useTitle(isNew ? 'Nouveau produit — Administration' : 'Modifier le produit — Administration')
  const { data: cats } = useAdminData<AdminCategory[]>('/categories')
  const { data: existing, loading, error } = useAdminData<Record<string, any>>(isNew ? null : `/products/${id}`)
  const [f, setF] = useState<Form>(EMPTY)
  const [slugTouched, setSlugTouched] = useState(false)
  const [errs, setErrs] = useState<Partial<Record<keyof Form, string>>>({})
  const [busy, setBusy] = useState(false)
  const set = <K extends keyof Form>(k: K, v: Form[K]) => { setF((s) => ({ ...s, [k]: v })); setErrs((e) => ({ ...e, [k]: undefined })) }

  useEffect(() => {
    if (!existing) return
    setF({
      name: existing.name, ref: existing.ref, slug: existing.slug, categoryId: String(existing.categoryId), stone: existing.stone, color: existing.color,
      origin: existing.origin, properties: existing.properties, shortDescription: existing.shortDescription, description: existing.description,
      price: centsToInput(existing.priceCents), compareAt: centsToInput(existing.compareAtCents), stock: String(existing.stock), weightG: String(existing.weightG),
      images: existing.images, featured: existing.featured, isNew: existing.isNew, active: existing.active,
    })
    setSlugTouched(true)
  }, [existing])
  // new products: default to the first category
  useEffect(() => { if (isNew && cats?.length && !f.categoryId) set('categoryId', String(cats[0]!.id)) }, [isNew, cats]) // eslint-disable-line react-hooks/exhaustive-deps

  const slug = slugTouched ? f.slug : slugPreview(`${f.name} ${f.ref}`)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const price = inputToCents(f.price)
    const compare = f.compareAt.trim() ? inputToCents(f.compareAt) : null
    const stock = parseInt(f.stock, 10)
    const next: typeof errs = {}
    if (!f.name.trim()) next.name = 'Nom requis'
    if (!f.categoryId) next.categoryId = 'Catégorie requise'
    if (price === null) next.price = 'Prix invalide'
    if (f.compareAt.trim() && (compare === null || compare <= (price ?? 0))) next.compareAt = 'Doit être supérieur au prix'
    if (!Number.isInteger(stock) || stock < 0) next.stock = 'Stock invalide'
    if (Object.keys(next).length) { setErrs(next); toast('Veuillez corriger les champs en erreur', 'error'); return }
    setBusy(true)
    try {
      const body = {
        name: f.name, ref: f.ref, slug: slugTouched ? f.slug : undefined, categoryId: Number(f.categoryId), stone: f.stone, color: f.color, origin: f.origin,
        properties: f.properties, shortDescription: f.shortDescription, description: f.description, priceCents: price, compareAtCents: compare,
        stock, weightG: parseInt(f.weightG, 10) || 0, images: f.images, featured: f.featured, isNew: f.isNew, active: f.active,
      }
      if (isNew) { await adminApi('/products', { method: 'POST', json: body }); toast('Produit créé'); nav('/admin/produits') }
      else { const r = await adminApi<{ slug: string }>(`/products/${id}`, { method: 'PUT', json: body }); setF((s) => ({ ...s, slug: r.slug })); toast('Modifications enregistrées') }
    } catch (err) { toast((err as Error).message, 'error') } finally { setBusy(false) }
  }

  const remove = async () => {
    if (!(await confirm({ title: `Supprimer « ${f.name} » ?`, text: 'Cette action est définitive. Si le produit a déjà été commandé, masquez-le plutôt.', confirmLabel: 'Supprimer', danger: true }))) return
    try { await adminApi(`/products/${id}`, { method: 'DELETE' }); toast('Produit supprimé'); nav('/admin/produits') } catch (err) { toast((err as Error).message, 'error') }
  }

  if (!isNew && !existing) return loading ? <Loading /> : <div className="ad-alert">{error || 'Produit introuvable'} <Link className="ad-link" to="/admin/produits">Retour</Link></div>

  return (
    <form onSubmit={submit} noValidate>
      <PageHead title={isNew ? 'Nouveau produit' : f.name || 'Modifier le produit'} sub={isNew ? undefined : `Référence ${f.ref || '—'}`}>
        <Link className="ad-btn" to="/admin/produits"><Ico name="left" size={16} />Produits</Link>
        {!isNew && <a className="ad-btn" href={`/produit/${f.slug}`} target="_blank" rel="noreferrer"><Ico name="external" size={16} />Voir en boutique</a>}
      </PageHead>
      <div className="ad-formgrid">
        <div>
          <Card title="Informations">
            <Field label="Nom du produit *" error={errs.name} htmlFor="pn"><input id="pn" className="ad-input" value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="Ex. Bracelet quartz rose 8 mm" /></Field>
            <Field label="Description courte" hint="Affichée sur les cartes produit (300 caractères max)"><input className="ad-input" maxLength={300} value={f.shortDescription} onChange={(e) => set('shortDescription', e.target.value)} /></Field>
            <Field label="Description complète"><textarea className="ad-input" style={{ minHeight: 180 }} maxLength={8000} value={f.description} onChange={(e) => set('description', e.target.value)} /></Field>
          </Card>
          <Card title="Photos">
            <ImageUploader value={f.images} onChange={(v) => set('images', v)} max={12} />
            <small className="ad-hint" style={{ display: 'block', marginTop: 10 }}>La première photo est l’image principale. Les images sont redimensionnées automatiquement.</small>
          </Card>
          <Card title="Caractéristiques">
            <div className="ad-row">
              <Field label="Pierre / minéral"><input className="ad-input" value={f.stone} onChange={(e) => set('stone', e.target.value)} placeholder="Améthyste" /></Field>
              <Field label="Origine"><input className="ad-input" value={f.origin} onChange={(e) => set('origin', e.target.value)} placeholder="Brésil" /></Field>
              <Field label="Poids (g)"><input className="ad-input" inputMode="numeric" value={f.weightG} onChange={(e) => set('weightG', e.target.value)} /></Field>
              <Field label="Couleur du fond" hint="Utilisée si pas de photo"><input className="ad-input" type="color" value={f.color} onChange={(e) => set('color', e.target.value)} /></Field>
            </div>
            <Field label="Propriétés / vertus" hint="Entrée ou virgule pour ajouter (Amour, Apaisement…)"><TagInput value={f.properties} onChange={(v) => set('properties', v)} placeholder="Ajouter une propriété" /></Field>
          </Card>
          <Card title="Référencement (URL)">
            <Field label="Adresse de la page" hint={isNew ? 'Générée automatiquement depuis le nom' : 'Modifier ce champ change l’URL publique du produit'}>
              <input className="ad-input" value={slug} onChange={(e) => { setSlugTouched(true); set('slug', slugPreview(e.target.value)) }} />
            </Field>
            <div className="ad-url">/produit/{slug || '…'}</div>
          </Card>
        </div>
        <div>
          <Card title="Visibilité">
            <div className="ad-toggle-row"><div><b>En ligne</b><small>Visible dans la boutique</small></div><Switch checked={f.active} onChange={(v) => set('active', v)} label="En ligne" /></div>
            <div className="ad-toggle-row"><div><b>Produit vedette</b><small>Mis en avant sur l’accueil</small></div><Switch checked={f.featured} onChange={(v) => set('featured', v)} label="Vedette" /></div>
            <div className="ad-toggle-row"><div><b>Nouveauté</b><small>Badge « Nouveau »</small></div><Switch checked={f.isNew} onChange={(v) => set('isNew', v)} label="Nouveauté" /></div>
          </Card>
          <Card title="Organisation">
            <Field label="Catégorie *" error={errs.categoryId}>
              <select className="ad-input" value={f.categoryId} onChange={(e) => set('categoryId', e.target.value)}>{cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            </Field>
            <Field label="Référence (SKU)"><input className="ad-input" value={f.ref} onChange={(e) => set('ref', e.target.value)} placeholder="MC-1234" /></Field>
          </Card>
          <Card title="Prix & stock">
            <Field label="Prix TTC *" error={errs.price}><div className="ad-affix"><input className="ad-input" inputMode="decimal" value={f.price} onChange={(e) => set('price', e.target.value)} placeholder="0,00" /><span>€</span></div></Field>
            <Field label="Prix barré (avant remise)" error={errs.compareAt} hint="Optionnel — affiche la remise"><div className="ad-affix"><input className="ad-input" inputMode="decimal" value={f.compareAt} onChange={(e) => set('compareAt', e.target.value)} placeholder="0,00" /><span>€</span></div></Field>
            <Field label="Stock *" error={errs.stock} hint="Pièce unique : mettre 1"><input className="ad-input" inputMode="numeric" value={f.stock} onChange={(e) => set('stock', e.target.value)} /></Field>
          </Card>
        </div>
      </div>
      <div className="ad-savebar">
        {!isNew && <button type="button" className="ad-btn ghost-danger" onClick={remove}><Ico name="trash" size={16} />Supprimer</button>}
        <span className="grow" />
        <Link className="ad-btn" to="/admin/produits">Annuler</Link>
        <button className="ad-btn primary" disabled={busy}>{busy ? 'Enregistrement…' : isNew ? 'Créer le produit' : 'Enregistrer'}</button>
      </div>
    </form>
  )
}
