import { useState } from 'react'
import type { FormEvent } from 'react'
import { api } from '../lib/api'

/** Contact form shared by the Contact page and each boutique page. Consent wording is the client's. */
export function ContactForm({ subject = '', title = 'Envoyer un message', idPrefix = 'c' }: { subject?: string; title?: string; idPrefix?: string }) {
  const [f, setF] = useState({ name: '', email: '', message: '' })
  const [consent, setConsent] = useState(false)
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const bind = (k: keyof typeof f) => ({ value: f[k], onChange: (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value }) })

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setState('sending')
    try {
      await api('/contact', { method: 'POST', json: { ...f, subject } })
      setState('sent')
      setF({ name: '', email: '', message: '' })
      setConsent(false)
    } catch {
      setState('error')
    }
  }

  return (
    <form className="panel" onSubmit={submit}>
      <h2>{title}</h2>
      {state === 'sent' && <div className="alert alert-ok" role="status">Merci ! Nous vous recontacterons dès que possible.</div>}
      {state === 'error' && <div className="alert alert-error" role="alert">Une erreur s’est produite lors de l’envoi de votre message. Veuillez réessayer.</div>}
      <div className="row-2">
        <div className="field"><label htmlFor={`${idPrefix}-name`}>Nom*</label><input id={`${idPrefix}-name`} className="input" required maxLength={120} autoComplete="name" {...bind('name')} /></div>
        <div className="field"><label htmlFor={`${idPrefix}-email`}>E-mail*</label><input id={`${idPrefix}-email`} className="input" type="email" required autoComplete="email" {...bind('email')} /></div>
      </div>
      <div className="field"><label htmlFor={`${idPrefix}-msg`}>Message*</label><textarea id={`${idPrefix}-msg`} className="input" required minLength={5} maxLength={4000} {...bind('message')} /></div>
      <label className="check consent">
        <span className="lbl">
          <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          J’accepte que ces données soient stockées et traitées dans le but d’établir un contact. Je suis conscient que je peux révoquer mon consentement à tout moment.*
        </span>
      </label>
      <small className="muted">* Indique les champs obligatoires</small>
      <div style={{ marginTop: 14 }}><button className="btn btn-primary btn-lg" disabled={state === 'sending'}>{state === 'sending' ? 'Envoi…' : 'Envoyer'}</button></div>
    </form>
  )
}
