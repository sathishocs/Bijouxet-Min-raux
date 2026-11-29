import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTitle } from '../../lib/format'
import type { Me } from '../AdminApp'
import { adminApi, fmtDate, useAdminData } from '../api'
import { Ico } from '../icons'
import { Card, Field, PageHead, useUi } from '../ui'

export default function Settings({ me }: { me: Me }) {
  useTitle('Paramètres — Administration')
  const { toast, confirm } = useUi()
  const { data: team, reload } = useAdminData<{ id: number; email: string; name: string; createdAt: string; lastLoginAt: string | null }[]>('/team')
  const [pw, setPw] = useState({ current: '', next: '', again: '' })
  const [nu, setNu] = useState({ name: '', email: '', password: '' })
  const [busy, setBusy] = useState(false)

  const changePw = async (e: FormEvent) => {
    e.preventDefault()
    if (pw.next !== pw.again) { toast('Les deux mots de passe ne correspondent pas', 'error'); return }
    setBusy(true)
    try { await adminApi('/me/password', { method: 'PUT', json: { current: pw.current, next: pw.next } }); toast('Mot de passe modifié'); setPw({ current: '', next: '', again: '' }) }
    catch (err) { toast((err as Error).message, 'error') } finally { setBusy(false) }
  }
  const addAdmin = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true)
    try { await adminApi('/team', { method: 'POST', json: nu }); toast('Compte créé'); setNu({ name: '', email: '', password: '' }); reload() }
    catch (err) { toast((err as Error).message, 'error') } finally { setBusy(false) }
  }
  const remove = async (id: number, email: string) => {
    if (!(await confirm({ title: `Supprimer le compte ${email} ?`, text: 'Cette personne ne pourra plus se connecter.', confirmLabel: 'Supprimer', danger: true }))) return
    try { await adminApi(`/team/${id}`, { method: 'DELETE' }); toast('Compte supprimé'); reload() } catch (err) { toast((err as Error).message, 'error') }
  }

  return (
    <>
      <PageHead title="Paramètres" sub={`Connecté en tant que ${me.email}`} />
      <div className="ad-row" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16, alignItems: 'start' }}>
        <Card title="Changer mon mot de passe">
          <form onSubmit={changePw}>
            <Field label="Mot de passe actuel"><input className="ad-input" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} required /></Field>
            <Field label="Nouveau mot de passe" hint="8 caractères minimum"><input className="ad-input" type="password" autoComplete="new-password" minLength={8} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} required /></Field>
            <Field label="Confirmer"><input className="ad-input" type="password" autoComplete="new-password" value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} required /></Field>
            <button className="ad-btn primary" disabled={busy}>Modifier le mot de passe</button>
            <small className="ad-hint" style={{ display: 'block', marginTop: 8 }}>Vos autres sessions seront déconnectées.</small>
          </form>
        </Card>
        <Card title="Équipe (accès administration)" flush>
          <ul className="ad-list">
            {team?.map((a) => (
              <li key={a.id}>
                <div className="grow"><b>{a.name || a.email}{a.id === me.id && ' (vous)'}</b><small>{a.email} · dernière connexion {fmtDate(a.lastLoginAt)}</small></div>
                {a.id !== me.id && <button className="ad-icon-btn danger" onClick={() => remove(a.id, a.email)} aria-label={`Supprimer ${a.email}`}><Ico name="trash" /></button>}
              </li>
            ))}
          </ul>
          <form onSubmit={addAdmin} style={{ padding: 18, borderTop: '1px solid var(--a-line2)' }}>
            <b style={{ display: 'block', marginBottom: 10 }}>Ajouter un administrateur</b>
            <Field label="Nom"><input className="ad-input" value={nu.name} onChange={(e) => setNu({ ...nu, name: e.target.value })} /></Field>
            <Field label="E-mail"><input className="ad-input" type="email" value={nu.email} onChange={(e) => setNu({ ...nu, email: e.target.value })} required /></Field>
            <Field label="Mot de passe provisoire" hint="8 caractères minimum"><input className="ad-input" type="text" autoComplete="off" minLength={8} value={nu.password} onChange={(e) => setNu({ ...nu, password: e.target.value })} required /></Field>
            <button className="ad-btn" disabled={busy}><Ico name="plus" size={16} />Créer le compte</button>
          </form>
        </Card>
      </div>
    </>
  )
}
