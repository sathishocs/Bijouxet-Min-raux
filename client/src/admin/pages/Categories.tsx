import { useState } from 'react'
import { useTitle } from '../../lib/format'
import { adminApi, slugPreview, useAdminData } from '../api'
import { Ico } from '../icons'
import { Card, Empty, Field, ImageUploader, Loading, Modal, PageHead, useUi } from '../ui'
import type { AdminCategory } from './Products'

type Draft = { id?: number; name: string; slug: string; description: string; color: string; image: string[] }
const BLANK: Draft = { name: '', slug: '', description: '', color: '#8b5cf6', image: [] }

export default function Categories() {
  useTitle('Catégories — Administration')
  const { toast, confirm } = useUi()
  const { data, loading, reload } = useAdminData<AdminCategory[]>('/categories')
  const [draft, setDraft] = useState<Draft | null>(null)
  const [busy, setBusy] = useState(false)

  const save = async () => {
    if (!draft) return
    if (!draft.name.trim()) { toast('Le nom est requis', 'error'); return }
    setBusy(true)
    const body = { name: draft.name, slug: draft.slug || undefined, description: draft.description, color: draft.color, imageUrl: draft.image[0] ?? null }
    try {
      if (draft.id) await adminApi(`/categories/${draft.id}`, { method: 'PUT', json: body })
      else await adminApi('/categories', { method: 'POST', json: body })
      toast(draft.id ? 'Catégorie enregistrée' : 'Catégorie créée'); setDraft(null); reload()
    } catch (e) { toast((e as Error).message, 'error') } finally { setBusy(false) }
  }
  const remove = async (c: AdminCategory) => {
    if (!(await confirm({ title: `Supprimer « ${c.name} » ?`, confirmLabel: 'Supprimer', danger: true }))) return
    try { await adminApi(`/categories/${c.id}`, { method: 'DELETE' }); toast('Catégorie supprimée'); reload() } catch (e) { toast((e as Error).message, 'error') }
  }
  const move = async (i: number, d: number) => {
    if (!data) return
    const ids = data.map((c) => c.id); const j = i + d
    if (j < 0 || j >= ids.length) return
    ;[ids[i], ids[j]] = [ids[j]!, ids[i]!]
    try { await adminApi('/categories/order', { method: 'PUT', json: { ids } }); reload() } catch (e) { toast((e as Error).message, 'error') }
  }

  return (
    <>
      <PageHead title="Catégories" sub="L’ordre ci-dessous est celui du menu de la boutique">
        <button className="ad-btn primary" onClick={() => setDraft(BLANK)}><Ico name="plus" size={16} />Nouvelle catégorie</button>
      </PageHead>
      <Card flush>
        {!data ? (loading ? <Loading /> : null) : data.length === 0 ? <Empty icon="folder" title="Aucune catégorie" /> : (
          <table className="ad-table">
            <thead><tr><th>Catégorie</th><th>Adresse</th><th className="num">Produits</th><th>Ordre</th><th /></tr></thead>
            <tbody>
              {data.map((c, i) => (
                <tr key={c.id}>
                  <td><div className="ad-cell">
                    {c.imageUrl ? <img className="ad-thumb" src={c.imageUrl} alt="" /> : <span className="ad-thumb" style={{ background: c.color }} />}
                    <div><b>{c.name}</b><small>{c.description.slice(0, 70)}{c.description.length > 70 ? '…' : ''}</small></div></div></td>
                  <td className="ad-mute">/boutique?category={c.slug}</td>
                  <td className="num">{c.productCount}</td>
                  <td>
                    <button className="ad-icon-btn" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Monter"><Ico name="up" size={16} /></button>
                    <button className="ad-icon-btn" disabled={i === data.length - 1} onClick={() => move(i, 1)} aria-label="Descendre"><Ico name="down" size={16} /></button>
                  </td>
                  <td className="actions">
                    <button className="ad-icon-btn" onClick={() => setDraft({ id: c.id, name: c.name, slug: c.slug, description: c.description, color: c.color, image: c.imageUrl ? [c.imageUrl] : [] })} aria-label="Modifier"><Ico name="edit" /></button>
                    <button className="ad-icon-btn danger" onClick={() => remove(c)} aria-label="Supprimer"><Ico name="trash" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      {draft && (
        <Modal title={draft.id ? 'Modifier la catégorie' : 'Nouvelle catégorie'} onClose={() => setDraft(null)}
          footer={<><button className="ad-btn" onClick={() => setDraft(null)}>Annuler</button><button className="ad-btn primary" onClick={save} disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button></>}>
          <Field label="Nom *"><input className="ad-input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} autoFocus /></Field>
          <Field label="Adresse (slug)" hint={draft.id ? 'Attention : modifier le slug change les liens existants' : 'Générée depuis le nom si vide'}>
            <input className="ad-input" value={draft.slug} placeholder={slugPreview(draft.name)} onChange={(e) => setDraft({ ...draft, slug: slugPreview(e.target.value) })} /></Field>
          <Field label="Description"><textarea className="ad-input" maxLength={1000} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></Field>
          <div className="ad-row">
            <Field label="Couleur"><input className="ad-input" type="color" value={draft.color} onChange={(e) => setDraft({ ...draft, color: e.target.value })} /></Field>
          </div>
          <Field label="Image"><div style={{ maxWidth: 140 }}><ImageUploader value={draft.image} onChange={(v) => setDraft({ ...draft, image: v })} max={1} /></div></Field>
        </Modal>
      )}
    </>
  )
}
