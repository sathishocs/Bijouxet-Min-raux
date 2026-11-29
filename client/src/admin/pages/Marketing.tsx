import { useState } from 'react'
import { useTitle } from '../../lib/format'
import { adminApi, centsToInput, dateInputToIso, eur, fmtDate, inputToCents, isoToDateInput, useAdminData } from '../api'
import { Ico } from '../icons'
import { Badge, Card, Empty, Field, Loading, Modal, PageHead, Switch, useUi } from '../ui'

// =================================================================== coupons
interface Coupon { id: number; code: string; kind: 'free_shipping' | 'percent' | 'fixed'; value: number; minSubtotalCents: number; startsAt: string | null; endsAt: string | null; maxUses: number | null; usedCount: number; active: boolean; description: string }
interface CouponDraft { id?: number; code: string; kind: Coupon['kind']; value: string; min: string; starts: string; ends: string; maxUses: string; active: boolean; description: string }
const KIND_FR = { free_shipping: 'Livraison offerte', percent: 'Pourcentage', fixed: 'Montant fixe' }
const BLANK_C: CouponDraft = { code: '', kind: 'free_shipping', value: '', min: '', starts: '', ends: '', maxUses: '', active: true, description: '' }
const couponValue = (c: Coupon) => (c.kind === 'free_shipping' ? 'Port offert' : c.kind === 'percent' ? `−${c.value} %` : `−${eur(c.value)}`)

function couponState(c: Coupon): { tone: 'ok' | 'muted' | 'warn'; label: string } {
  const now = Date.now()
  if (!c.active) return { tone: 'muted', label: 'Désactivé' }
  if (c.endsAt && new Date(c.endsAt).getTime() < now) return { tone: 'muted', label: 'Expiré' }
  if (c.startsAt && new Date(c.startsAt).getTime() > now) return { tone: 'warn', label: 'Programmé' }
  if (c.maxUses != null && c.usedCount >= c.maxUses) return { tone: 'muted', label: 'Épuisé' }
  return { tone: 'ok', label: 'Actif' }
}

export function Coupons() {
  useTitle('Codes promo — Administration')
  const { toast, confirm } = useUi()
  const { data, loading, reload } = useAdminData<Coupon[]>('/coupons')
  const [d, setD] = useState<CouponDraft | null>(null)
  const [busy, setBusy] = useState(false)

  const edit = (c: Coupon) => setD({ id: c.id, code: c.code, kind: c.kind, value: c.kind === 'percent' ? String(c.value) : c.kind === 'fixed' ? centsToInput(c.value) : '', min: c.minSubtotalCents ? centsToInput(c.minSubtotalCents) : '',
    starts: isoToDateInput(c.startsAt), ends: isoToDateInput(c.endsAt), maxUses: c.maxUses == null ? '' : String(c.maxUses), active: c.active, description: c.description })
  const save = async () => {
    if (!d) return
    let value = 0
    if (d.kind === 'percent') value = parseInt(d.value, 10)
    if (d.kind === 'fixed') value = inputToCents(d.value) ?? 0
    const body = { code: d.code, kind: d.kind, value: value || 0, minSubtotalCents: d.min ? (inputToCents(d.min) ?? 0) : 0,
      startsAt: dateInputToIso(d.starts), endsAt: dateInputToIso(d.ends, true), maxUses: d.maxUses ? parseInt(d.maxUses, 10) : null, active: d.active, description: d.description }
    setBusy(true)
    try {
      if (d.id) await adminApi(`/coupons/${d.id}`, { method: 'PUT', json: body }); else await adminApi('/coupons', { method: 'POST', json: body })
      toast('Code promo enregistré'); setD(null); reload()
    } catch (e) { toast((e as Error).message, 'error') } finally { setBusy(false) }
  }
  const remove = async (c: Coupon) => {
    if (!(await confirm({ title: `Supprimer le code ${c.code} ?`, confirmLabel: 'Supprimer', danger: true }))) return
    try { await adminApi(`/coupons/${c.id}`, { method: 'DELETE' }); toast('Code supprimé'); reload() } catch (e) { toast((e as Error).message, 'error') }
  }
  const toggle = async (c: Coupon, active: boolean) => {
    try {
      await adminApi(`/coupons/${c.id}`, { method: 'PUT', json: { code: c.code, kind: c.kind, value: c.value, minSubtotalCents: c.minSubtotalCents, startsAt: c.startsAt, endsAt: c.endsAt, maxUses: c.maxUses, active, description: c.description } })
      reload()
    } catch (e) { toast((e as Error).message, 'error') }
  }

  return (
    <>
      <PageHead title="Codes promo" sub="Saisis par les clients au moment du paiement">
        <button className="ad-btn primary" onClick={() => setD(BLANK_C)}><Ico name="plus" size={16} />Nouveau code</button>
      </PageHead>
      <Card flush>
        {!data ? (loading ? <Loading /> : null) : data.length === 0 ? <Empty icon="tag" title="Aucun code promo" /> : (
          <table className="ad-table">
            <thead><tr><th>Code</th><th>Remise</th><th>Conditions</th><th>Période</th><th className="num">Utilisations</th><th>Statut</th><th>Actif</th><th /></tr></thead>
            <tbody>
              {data.map((c) => { const s = couponState(c); return (
                <tr key={c.id}>
                  <td><b style={{ fontFamily: 'monospace', fontSize: 14 }}>{c.code}</b>{c.description && <><br /><small className="ad-mute">{c.description}</small></>}</td>
                  <td><Badge tone="brand">{couponValue(c)}</Badge></td>
                  <td className="ad-mute">{c.minSubtotalCents ? `Dès ${eur(c.minSubtotalCents)}` : 'Aucune'}</td>
                  <td className="ad-mute">{c.startsAt || c.endsAt ? `${fmtDate(c.startsAt)} → ${fmtDate(c.endsAt)}` : 'Illimitée'}</td>
                  <td className="num">{c.usedCount}{c.maxUses != null && ` / ${c.maxUses}`}</td>
                  <td><Badge tone={s.tone}>{s.label}</Badge></td>
                  <td><Switch checked={c.active} onChange={(v) => toggle(c, v)} label={`Activer ${c.code}`} /></td>
                  <td className="actions">
                    <button className="ad-icon-btn" onClick={() => edit(c)} aria-label="Modifier"><Ico name="edit" /></button>
                    <button className="ad-icon-btn danger" onClick={() => remove(c)} aria-label="Supprimer"><Ico name="trash" /></button>
                  </td>
                </tr>) })}
            </tbody>
          </table>
        )}
      </Card>
      {d && (
        <Modal title={d.id ? 'Modifier le code promo' : 'Nouveau code promo'} onClose={() => setD(null)}
          footer={<><button className="ad-btn" onClick={() => setD(null)}>Annuler</button><button className="ad-btn primary" onClick={save} disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button></>}>
          <div className="ad-row">
            <Field label="Code *"><input className="ad-input" style={{ textTransform: 'uppercase' }} value={d.code} onChange={(e) => setD({ ...d, code: e.target.value.toUpperCase() })} placeholder="PRINTEMPS10" autoFocus /></Field>
            <Field label="Type de remise">
              <select className="ad-input" value={d.kind} onChange={(e) => setD({ ...d, kind: e.target.value as Coupon['kind'], value: '' })}>
                {Object.entries(KIND_FR).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select></Field>
            {d.kind !== 'free_shipping' && (
              <Field label={d.kind === 'percent' ? 'Pourcentage *' : 'Montant *'}><div className="ad-affix"><input className="ad-input" inputMode="decimal" value={d.value} onChange={(e) => setD({ ...d, value: e.target.value })} /><span>{d.kind === 'percent' ? '%' : '€'}</span></div></Field>
            )}
          </div>
          <div className="ad-row">
            <Field label="Panier minimum" hint="Vide = aucun"><div className="ad-affix"><input className="ad-input" inputMode="decimal" value={d.min} onChange={(e) => setD({ ...d, min: e.target.value })} /><span>€</span></div></Field>
            <Field label="Utilisations max." hint="Vide = illimité"><input className="ad-input" inputMode="numeric" value={d.maxUses} onChange={(e) => setD({ ...d, maxUses: e.target.value })} /></Field>
          </div>
          <div className="ad-row">
            <Field label="Début"><input className="ad-input" type="date" value={d.starts} onChange={(e) => setD({ ...d, starts: e.target.value })} /></Field>
            <Field label="Fin (incluse)"><input className="ad-input" type="date" value={d.ends} onChange={(e) => setD({ ...d, ends: e.target.value })} /></Field>
          </div>
          <Field label="Description interne"><input className="ad-input" value={d.description} onChange={(e) => setD({ ...d, description: e.target.value })} /></Field>
          <div className="ad-toggle-row"><b>Actif</b><Switch checked={d.active} onChange={(v) => setD({ ...d, active: v })} label="Actif" /></div>
        </Modal>
      )}
    </>
  )
}

// ================================================================ promotions
interface Promo { id: number; slug: string; title: string; text: string; detail: string; code: string; ctaLabel: string; ctaUrl: string; note: string; startsAt: string | null; endsAt: string | null; active: boolean }
interface PromoDraft { id?: number; title: string; text: string; detail: string; code: string; ctaLabel: string; ctaUrl: string; note: string; starts: string; ends: string; active: boolean }
const BLANK_P: PromoDraft = { title: '', text: '', detail: '', code: '', ctaLabel: '', ctaUrl: '', note: '', starts: '', ends: '', active: true }

export function Promotions() {
  useTitle('Bandeaux promo — Administration')
  const { toast, confirm } = useUi()
  const { data, loading, reload } = useAdminData<Promo[]>('/promotions')
  const [d, setD] = useState<PromoDraft | null>(null)
  const [busy, setBusy] = useState(false)
  const edit = (p: Promo) => setD({ id: p.id, title: p.title, text: p.text, detail: p.detail, code: p.code, ctaLabel: p.ctaLabel, ctaUrl: p.ctaUrl, note: p.note, starts: isoToDateInput(p.startsAt), ends: isoToDateInput(p.endsAt), active: p.active })
  const body = (x: PromoDraft) => ({ title: x.title, text: x.text, detail: x.detail, code: x.code, ctaLabel: x.ctaLabel, ctaUrl: x.ctaUrl, note: x.note, startsAt: dateInputToIso(x.starts), endsAt: dateInputToIso(x.ends, true), active: x.active })
  const save = async () => {
    if (!d) return
    setBusy(true)
    try {
      if (d.id) await adminApi(`/promotions/${d.id}`, { method: 'PUT', json: body(d) }); else await adminApi('/promotions', { method: 'POST', json: body(d) })
      toast('Bandeau enregistré'); setD(null); reload()
    } catch (e) { toast((e as Error).message, 'error') } finally { setBusy(false) }
  }
  const toggle = async (p: Promo, active: boolean) => {
    try { await adminApi(`/promotions/${p.id}`, { method: 'PUT', json: { ...body({ ...p, starts: isoToDateInput(p.startsAt), ends: isoToDateInput(p.endsAt) } as PromoDraft), startsAt: p.startsAt, endsAt: p.endsAt, active } }); reload() } catch (e) { toast((e as Error).message, 'error') }
  }
  const remove = async (p: Promo) => {
    if (!(await confirm({ title: `Supprimer « ${p.title} » ?`, confirmLabel: 'Supprimer', danger: true }))) return
    try { await adminApi(`/promotions/${p.id}`, { method: 'DELETE' }); toast('Bandeau supprimé'); reload() } catch (e) { toast((e as Error).message, 'error') }
  }
  return (
    <>
      <PageHead title="Bandeaux promo" sub="Affichés automatiquement sur la boutique entre leurs dates de début et de fin">
        <button className="ad-btn primary" onClick={() => setD(BLANK_P)}><Ico name="plus" size={16} />Nouveau bandeau</button>
      </PageHead>
      <Card flush>
        {!data ? (loading ? <Loading /> : null) : data.length === 0 ? <Empty icon="megaphone" title="Aucun bandeau" /> : (
          <table className="ad-table">
            <thead><tr><th>Bandeau</th><th>Code affiché</th><th>Période</th><th>Actif</th><th /></tr></thead>
            <tbody>
              {data.map((p) => (
                <tr key={p.id}>
                  <td><b>{p.title}</b><br /><small className="ad-mute">{p.text}</small></td>
                  <td>{p.code ? <b style={{ fontFamily: 'monospace' }}>{p.code}</b> : <span className="ad-mute">—</span>}</td>
                  <td className="ad-mute">{p.startsAt || p.endsAt ? `${fmtDate(p.startsAt)} → ${fmtDate(p.endsAt)}` : 'Permanent'}</td>
                  <td><Switch checked={p.active} onChange={(v) => toggle(p, v)} label={`Activer ${p.title}`} /></td>
                  <td className="actions">
                    <button className="ad-icon-btn" onClick={() => edit(p)} aria-label="Modifier"><Ico name="edit" /></button>
                    <button className="ad-icon-btn danger" onClick={() => remove(p)} aria-label="Supprimer"><Ico name="trash" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      {d && (
        <Modal title={d.id ? 'Modifier le bandeau' : 'Nouveau bandeau'} onClose={() => setD(null)}
          footer={<><button className="ad-btn" onClick={() => setD(null)}>Annuler</button><button className="ad-btn primary" onClick={save} disabled={busy || !d.title.trim()}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button></>}>
          <Field label="Titre *"><input className="ad-input" value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} autoFocus /></Field>
          <Field label="Texte court"><input className="ad-input" value={d.text} onChange={(e) => setD({ ...d, text: e.target.value })} /></Field>
          <Field label="Détail"><textarea className="ad-input" value={d.detail} onChange={(e) => setD({ ...d, detail: e.target.value })} /></Field>
          <div className="ad-row">
            <Field label="Code promo affiché" hint="Copiable par le client"><input className="ad-input" value={d.code} onChange={(e) => setD({ ...d, code: e.target.value.toUpperCase() })} /></Field>
            <Field label="Mention (petits caractères)"><input className="ad-input" value={d.note} onChange={(e) => setD({ ...d, note: e.target.value })} /></Field>
          </div>
          <div className="ad-row">
            <Field label="Texte du bouton"><input className="ad-input" value={d.ctaLabel} onChange={(e) => setD({ ...d, ctaLabel: e.target.value })} placeholder="J’en profite" /></Field>
            <Field label="Lien du bouton" hint="/boutique ou https://…"><input className="ad-input" value={d.ctaUrl} onChange={(e) => setD({ ...d, ctaUrl: e.target.value })} /></Field>
          </div>
          <div className="ad-row">
            <Field label="Début"><input className="ad-input" type="date" value={d.starts} onChange={(e) => setD({ ...d, starts: e.target.value })} /></Field>
            <Field label="Fin (incluse)" hint="Active le compte à rebours"><input className="ad-input" type="date" value={d.ends} onChange={(e) => setD({ ...d, ends: e.target.value })} /></Field>
          </div>
          <div className="ad-toggle-row"><b>Actif</b><Switch checked={d.active} onChange={(v) => setD({ ...d, active: v })} label="Actif" /></div>
        </Modal>
      )}
    </>
  )
}
