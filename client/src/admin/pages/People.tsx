import { useState } from 'react'
import { useTitle } from '../../lib/format'
import { adminApi, eur, fmtDate, fmtDateTime, useAdminData } from '../api'
import { Ico } from '../icons'
import { Card, Empty, Loading, PageHead, useDebounced, useUi } from '../ui'

export function Customers() {
  useTitle('Comptes clients — Administration')
  const [q, setQ] = useState('')
  const dq = useDebounced(q)
  const { data, loading } = useAdminData<{ id: number; email: string; name: string; phone: string; createdAt: string; orders: number; spentCents: number; lastOrderAt: string | null }[]>(`/customers?q=${encodeURIComponent(dq)}`)
  return (
    <>
      <PageHead title="Comptes clients" sub="Clients inscrits sur la boutique (les commandes sans compte figurent dans « Commandes »)" />
      <Card flush>
        <div className="ad-toolbar"><div className="ad-search"><Ico name="search" /><input className="ad-input" placeholder="Nom ou e-mail…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher" /></div></div>
        {!data ? (loading ? <Loading /> : null) : data.length === 0 ? <Empty icon="users" title="Aucun compte client" /> : (
          <table className="ad-table">
            <thead><tr><th>Client</th><th>Téléphone</th><th>Inscrit le</th><th className="num">Commandes</th><th className="num">Total dépensé</th><th>Dernière commande</th></tr></thead>
            <tbody>
              {data.map((c) => (
                <tr key={c.id}>
                  <td><b>{c.name || '—'}</b><br /><a className="ad-link" href={`mailto:${c.email}`}>{c.email}</a></td>
                  <td className="ad-mute">{c.phone || '—'}</td><td className="ad-mute">{fmtDate(c.createdAt)}</td>
                  <td className="num">{c.orders}</td><td className="num">{eur(c.spentCents)}</td><td className="ad-mute">{fmtDate(c.lastOrderAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </>
  )
}

export function Newsletter() {
  useTitle('Newsletter — Administration')
  const { toast, confirm } = useUi()
  const { data, loading, reload } = useAdminData<{ email: string; createdAt: string }[]>('/newsletter')
  const remove = async (email: string) => {
    if (!(await confirm({ title: `Retirer ${email} ?`, text: 'L’adresse sera supprimée de la liste.', confirmLabel: 'Retirer', danger: true }))) return
    try { await adminApi(`/newsletter/${encodeURIComponent(email)}`, { method: 'DELETE' }); toast('Adresse retirée'); reload() } catch (e) { toast((e as Error).message, 'error') }
  }
  return (
    <>
      <PageHead title="Newsletter" sub={data ? `${data.length} abonné${data.length > 1 ? 's' : ''}` : undefined}>
        <a className="ad-btn" href="/api/admin/newsletter/export.csv"><Ico name="download" size={16} />Exporter en CSV</a>
      </PageHead>
      <Card flush>
        {!data ? (loading ? <Loading /> : null) : data.length === 0 ? <Empty icon="mail" title="Aucun abonné" /> : (
          <table className="ad-table" style={{ minWidth: 0 }}>
            <thead><tr><th>E-mail</th><th>Inscrit le</th><th /></tr></thead>
            <tbody>
              {data.map((s) => (
                <tr key={s.email}><td>{s.email}</td><td className="ad-mute">{fmtDate(s.createdAt)}</td>
                  <td className="actions"><button className="ad-icon-btn danger" onClick={() => remove(s.email)} aria-label={`Retirer ${s.email}`}><Ico name="trash" /></button></td></tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </>
  )
}

export function Messages() {
  useTitle('Messages — Administration')
  const { toast, confirm } = useUi()
  const { data, loading, reload } = useAdminData<{ id: number; name: string; email: string; subject: string; message: string; createdAt: string }[]>('/messages')
  const remove = async (id: number) => {
    if (!(await confirm({ title: 'Supprimer ce message ?', confirmLabel: 'Supprimer', danger: true }))) return
    try { await adminApi(`/messages/${id}`, { method: 'DELETE' }); toast('Message supprimé'); reload() } catch (e) { toast((e as Error).message, 'error') }
  }
  return (
    <>
      <PageHead title="Messages" sub="Reçus via le formulaire de contact" />
      <Card flush>
        {!data ? (loading ? <Loading /> : null) : data.length === 0 ? <Empty icon="message" title="Aucun message" /> : data.map((m) => (
          <article key={m.id} className="ad-msg">
            <header><div><b>{m.name}</b> <span className="ad-mute">· {m.email}</span></div><small className="ad-mute">{fmtDateTime(m.createdAt)}</small></header>
            {m.subject && <b>{m.subject}</b>}
            <p>{m.message}</p>
            <a className="ad-btn sm" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'Votre message'}`)}`}><Ico name="mail" size={14} />Répondre</a>{' '}
            <button className="ad-btn sm ghost-danger" onClick={() => remove(m.id)}><Ico name="trash" size={14} />Supprimer</button>
          </article>
        ))}
      </Card>
    </>
  )
}
