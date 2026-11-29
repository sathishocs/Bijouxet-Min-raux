import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { uploadImage } from './api'
import { Ico } from './icons'

// ------------------------------------------------------------------ toasts + confirm
interface Toast { id: number; text: string; tone: 'ok' | 'error' }
interface ConfirmOpts { title: string; text?: string; confirmLabel?: string; danger?: boolean }
interface UiCtx { toast: (text: string, tone?: Toast['tone']) => void; confirm: (o: ConfirmOpts) => Promise<boolean> }
const Ctx = createContext<UiCtx | null>(null)
// eslint-disable-next-line react-refresh/only-export-components
export const useUi = () => useContext(Ctx)!

export function UiProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const [dlg, setDlg] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null)
  const seq = useRef(0)
  const toast = useCallback((text: string, tone: Toast['tone'] = 'ok') => {
    const id = ++seq.current
    setToasts((t) => [...t, { id, text, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === 'error' ? 6000 : 3200)
  }, [])
  const confirm = useCallback((o: ConfirmOpts) => new Promise<boolean>((resolve) => setDlg({ ...o, resolve })), [])
  const value = useMemo(() => ({ toast, confirm }), [toast, confirm])
  const close = (v: boolean) => { dlg?.resolve(v); setDlg(null) }
  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="ad-toasts" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className={`ad-toast ${t.tone}`}><Ico name={t.tone === 'ok' ? 'check' : 'alert'} size={16} />{t.text}</div>)}
      </div>
      {dlg && (
        <Modal title={dlg.title} onClose={() => close(false)} size="sm"
          footer={<><button className="ad-btn" onClick={() => close(false)}>Annuler</button>
            <button className={`ad-btn ${dlg.danger ? 'danger' : 'primary'}`} onClick={() => close(true)} autoFocus>{dlg.confirmLabel ?? 'Confirmer'}</button></>}>
          {dlg.text && <p style={{ margin: 0 }}>{dlg.text}</p>}
        </Modal>
      )}
    </Ctx.Provider>
  )
}

// ------------------------------------------------------------------ layout bits
export function Modal({ title, onClose, children, footer, size = 'md', side = false }: {
  title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; size?: 'sm' | 'md' | 'lg'; side?: boolean
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [onClose])
  return (
    <div className={`ad-overlay${side ? ' side' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`ad-modal ${size}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="ad-modal-head"><h2>{title}</h2><button className="ad-icon-btn" onClick={onClose} aria-label="Fermer"><Ico name="x" /></button></div>
        <div className="ad-modal-body">{children}</div>
        {footer && <div className="ad-modal-foot">{footer}</div>}
      </div>
    </div>
  )
}

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="ad-pagehead">
      <div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
      {children && <div className="ad-pagehead-actions">{children}</div>}
    </div>
  )
}

export function Card({ title, actions, children, flush }: { title?: string; actions?: ReactNode; children: ReactNode; flush?: boolean }) {
  return (
    <section className="ad-card">
      {(title || actions) && <header className="ad-card-head"><h2>{title}</h2>{actions}</header>}
      <div className={flush ? 'ad-card-flush' : 'ad-card-body'}>{children}</div>
    </section>
  )
}

export function Field({ label, hint, error, children, htmlFor }: { label: string; hint?: string; error?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="ad-field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {hint && !error && <small className="ad-hint">{hint}</small>}
      {error && <small className="ad-err">{error}</small>}
    </div>
  )
}

export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} className={`ad-switch${checked ? ' on' : ''}`} onClick={() => onChange(!checked)}><span /></button>
  )
}

const TONES: Record<string, string> = {
  paid: 'ok', completed: 'ok', ready: 'ok', processing: 'warn', shipped: 'info', cancelled: 'muted', pending: 'muted',
}
export const STATUS_FR: Record<string, string> = {
  paid: 'Payée', processing: 'À préparer', shipped: 'Expédiée', ready: 'Prête (retrait)', completed: 'Terminée', cancelled: 'Annulée', pending: 'En attente',
}
export const Badge = ({ tone, children }: { tone: 'ok' | 'warn' | 'info' | 'muted' | 'danger' | 'brand'; children: ReactNode }) => <span className={`ad-badge ${tone}`}>{children}</span>
export const StatusBadge = ({ status }: { status: string }) => <Badge tone={(TONES[status] ?? 'muted') as 'ok'}>{STATUS_FR[status] ?? status}</Badge>

export function Empty({ icon, title, text, children }: { icon: Parameters<typeof Ico>[0]['name']; title: string; text?: string; children?: ReactNode }) {
  return <div className="ad-empty"><Ico name={icon} size={32} /><b>{title}</b>{text && <p>{text}</p>}{children}</div>
}
export const Loading = () => <div className="ad-loading"><span className="ad-spin" />Chargement…</div>

export function Pagination({ page, pages, total, onPage }: { page: number; pages: number; total: number; onPage: (p: number) => void }) {
  if (pages <= 1) return <div className="ad-pager"><small>{total} résultat{total > 1 ? 's' : ''}</small></div>
  return (
    <div className="ad-pager">
      <small>{total} résultats · page {page}/{pages}</small>
      <div>
        <button className="ad-btn sm" disabled={page <= 1} onClick={() => onPage(page - 1)}><Ico name="left" size={14} />Précédent</button>
        <button className="ad-btn sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>Suivant<Ico name="right" size={14} /></button>
      </div>
    </div>
  )
}

export function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value)
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t) }, [value, ms])
  return v
}

// ------------------------------------------------------------------ tags
export function TagInput({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [text, setText] = useState('')
  const add = (raw: string) => {
    const parts = raw.split(',').map((s) => s.trim()).filter((s) => s && !value.includes(s))
    if (parts.length) onChange([...value, ...parts].slice(0, 20))
    setText('')
  }
  return (
    <div className="ad-tags">
      {value.map((t) => <span key={t} className="ad-tag">{t}<button type="button" onClick={() => onChange(value.filter((x) => x !== t))} aria-label={`Retirer ${t}`}><Ico name="x" size={12} /></button></span>)}
      <input value={text} placeholder={value.length ? '' : placeholder} onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(text) } else if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1)) }}
        onBlur={() => text && add(text)} />
    </div>
  )
}

// ------------------------------------------------------------------ images
export function ImageUploader({ value, onChange, max = 1 }: { value: string[]; onChange: (v: string[]) => void; max?: number }) {
  const { toast } = useUi()
  const [busy, setBusy] = useState(0)
  const [drag, setDrag] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const latest = useRef(value)
  latest.current = value

  const upload = async (files: FileList | File[]) => {
    const list = Array.from(files).slice(0, Math.max(0, max - latest.current.length))
    if (!list.length) { toast(`Maximum ${max} image${max > 1 ? 's' : ''}`, 'error'); return }
    setBusy((n) => n + list.length)
    for (const f of list) {
      try {
        const url = await uploadImage(f)
        onChange([...latest.current, url].slice(0, max)); latest.current = [...latest.current, url]
      } catch (e) { toast((e as Error).message, 'error') } finally { setBusy((n) => n - 1) }
    }
  }
  const move = (i: number, d: number) => { const a = [...value]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j]!, a[i]!]; onChange(a) }

  return (
    <div>
      <div className="ad-imgs">
        {value.map((url, i) => (
          <div key={url} className="ad-img">
            <img src={url} alt="" />
            {i === 0 && max > 1 && <span className="ad-img-main">Principale</span>}
            <div className="ad-img-tools">
              {max > 1 && <>
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Déplacer à gauche"><Ico name="left" size={14} /></button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label="Déplacer à droite"><Ico name="right" size={14} /></button>
              </>}
              <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Supprimer l’image"><Ico name="trash" size={14} /></button>
            </div>
          </div>
        ))}
        {Array.from({ length: busy }).map((_, i) => <div key={`b${i}`} className="ad-img busy"><span className="ad-spin" /></div>)}
        {value.length + busy < max && (
          <button type="button" className={`ad-drop${drag ? ' over' : ''}`} onClick={() => input.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); void upload(e.dataTransfer.files) }}>
            <Ico name="upload" size={22} /><span>Ajouter</span><small>ou glisser ici</small>
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" multiple={max > 1} hidden onChange={(e) => { if (e.target.files) void upload(e.target.files); e.target.value = '' }} />
    </div>
  )
}
