import { useState } from 'react'
import type { FormEvent } from 'react'
import { api } from '../lib/api'

export function Newsletter() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setState('loading')
    try {
      await api('/newsletter', { method: 'POST', json: { email } })
      setState('ok')
      setEmail('')
    } catch {
      setState('error')
    }
  }

  return (
    <section className="newsletter" aria-labelledby="nl-title">
      <div>
        <h2 id="nl-title">Restez dans l’énergie</h2>
        <p>Nouveautés, pièces uniques et conseils de lithothérapie — un e-mail de temps en temps, jamais de spam.</p>
      </div>
      <div>
        {state === 'ok' ? (
          <p style={{ color: '#fff', fontWeight: 600 }}>Merci ! Vous êtes bien inscrit(e) ✨</p>
        ) : (
          <form onSubmit={submit}>
            <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="Votre adresse e-mail" aria-label="Adresse e-mail" autoComplete="email" />
            <button className="btn btn-primary" disabled={state === 'loading'}>S’inscrire</button>
          </form>
        )}
        {state === 'error' && <p style={{ color: '#fca5a5', marginTop: 8, fontSize: '.85rem' }}>Adresse invalide, réessayez.</p>}
      </div>
    </section>
  )
}
