import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode, type ButtonHTMLAttributes, type InputHTMLAttributes } from 'react'
import { ChevronLeft, ChevronRight, Star, X, ImagePlus, Trash2 } from 'lucide-react'
import { delFile, getFile, putPhoto, type Rec } from '../lib/store'
import { addDays, addMonths, daysIn, DOW, dow, fmt, today } from '../lib/time'
import { Peke, type PekePose } from './Peke'
import { Ico, Motif } from './art'
import type { IconName } from '../data/icons'
import type { MotifName } from '../data/motifs'

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ')

/* ---------- buttons ---------- */
export function Button({ v = 'primary', sm, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { v?: 'primary' | 'quiet' | 'text'; sm?: boolean }) {
  return <button type="button" {...p} className={cx('btn', `btn-${v}`, sm && 'btn-sm', className)} />
}
export function IconBtn({ label, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button type="button" aria-label={label} title={label} {...p} className={cx('icon-btn', className)} />
}

/* ---------- toasts and confirmation ---------- */
type Ask = { title: string; body?: string; yes?: string }
const Ctx = createContext<{ toast: (m: string, undo?: () => void) => void; ask: (a: Ask) => Promise<boolean> }>(null!)
export const useUI = () => useContext(Ctx)
export function UIProvider({ children }: { children: ReactNode }) {
  const [ts, setTs] = useState<{ id: number; m: string; undo?: () => void }[]>([])
  const [q, setQ] = useState<(Ask & { ok: (b: boolean) => void }) | null>(null)
  const toast = useCallback((m: string, undo?: () => void) => {
    const id = Date.now() + Math.random()
    setTs(t => [...t.slice(-2), { id, m, undo }])
    setTimeout(() => setTs(t => t.filter(x => x.id !== id)), undo ? 7000 : 3800)
  }, [])
  const ask = useCallback((a: Ask) => new Promise<boolean>(ok => setQ({ ...a, ok })), [])
  const end = (b: boolean) => { q?.ok(b); setQ(null) }
  return (
    <Ctx.Provider value={{ toast, ask }}>
      {children}
      {q && (
        <Sheet title={q.title} onClose={() => end(false)}>
          {q.body && <p className="note">{q.body}</p>}
          <div className="mt-6 flex justify-end gap-3"><Button v="quiet" onClick={() => end(false)}>Keep it</Button><Button onClick={() => end(true)}>{q.yes ?? 'Delete'}</Button></div>
        </Sheet>
      )}
      <div role="status" aria-live="polite" popover="manual" ref={el => { if (el && ts.length) { try { el.hidePopover(); el.showPopover() } catch { /* older browsers show it inline */ } } }}
        className="fixed inset-x-0 top-auto bottom-24 z-[90] m-0 mx-auto w-fit max-w-[92vw] flex-col gap-2 border-0 bg-transparent p-0 lg:bottom-8" style={{ display: ts.length ? 'flex' : 'none' }}>
        {ts.map(t => (
          <div key={t.id} className="toast flex items-center gap-4 rounded-full px-5 py-3 text-[0.94rem] shadow-xl" style={{ background: 'linear-gradient(160deg,#6d1a2e,#430c1a)', color: '#f8efe1' }}>
            <span>{t.m}</span>
            {t.undo && <button className="underline underline-offset-4" onClick={() => { t.undo!(); setTs(x => x.filter(y => y.id !== t.id)) }}>Undo</button>}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}

/* ---------- dialog ---------- */
export function Sheet({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  const down = useRef<EventTarget | null>(null)
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close() }, [])
  return (
    <dialog ref={ref} className={cx('sheet', wide && 'wide')} aria-label={title} onCancel={e => { if (e.target === e.currentTarget) { e.preventDefault(); onClose() } }}
      onMouseDown={e => { down.current = e.target }} onClick={e => { if (e.target === ref.current && down.current === ref.current) onClose() }}>
      <div className="flex max-h-[inherit] flex-col p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-8">
        <header className="mb-5 flex items-start justify-between gap-4"><h2>{title}</h2><IconBtn label="Close" onClick={onClose} className="-mt-1.5 -mr-2"><X size={20} strokeWidth={1.5} /></IconBtn></header>
        {children}
      </div>
    </dialog>
  )
}

/* ---------- fields ---------- */
export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return <label className={cx('field', className)}><span>{label}</span>{children}{hint && <small className="muted">{hint}</small>}</label>
}
export function Input({ className, onText, onChange, ...p }: InputHTMLAttributes<HTMLInputElement> & { onText?: (s: string) => void }) {
  return <input {...p} className={cx('input', className)} onChange={e => { onChange?.(e); onText?.(e.target.value) }} />
}
/** Text that saves when she pauses or leaves the field. */
export function AutoText({ value, onSave, lines, className, ...p }: { value: string; onSave: (s: string) => void; lines?: number; className?: string; placeholder?: string; 'aria-label'?: string; id?: string }) {
  const [v, set] = useState(value)
  const last = useRef(value), cur = useRef(value), save = useRef(onSave)
  save.current = onSave
  useEffect(() => { if (value !== last.current) { last.current = value; cur.current = value; set(value) } }, [value])
  const flush = useCallback(() => { if (cur.current !== last.current) { last.current = cur.current; save.current(cur.current) } }, [])
  useEffect(() => { const t = setTimeout(flush, 600); return () => clearTimeout(t) }, [v, flush])
  useEffect(() => { addEventListener('pagehide', flush); return () => { removeEventListener('pagehide', flush); flush() } }, [flush])
  const q = { ...p, value: v, onBlur: flush, onChange: (e: any) => { cur.current = e.target.value; set(e.target.value) } }
  return lines ? <textarea rows={lines} {...q} onKeyDown={lines === 1 ? e => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur() } } : undefined} className={cx('input', className)} style={{ minHeight: 0, ...(lines === 1 && { fieldSizing: 'content', resize: 'none', overflow: 'hidden' } as object) }} /> : <input {...q} className={cx('input', className)} />
}
export function Select({ value, onChange, options, className, ...p }: { value: string; onChange: (v: string) => void; options: readonly (string | [string, string])[]; className?: string; 'aria-label'?: string; id?: string }) {
  return <select {...p} className={cx('input', className)} value={value} onChange={e => onChange(e.target.value)}>{options.map(o => { const [v, l] = typeof o === 'string' ? [o, o] : o; return <option key={v} value={v}>{l}</option> })}</select>
}
export const Check = ({ checked, onChange, label }: { checked: boolean; onChange: (b: boolean) => void; label: string }) => <input type="checkbox" className="check" checked={checked} onChange={e => onChange(e.target.checked)} aria-label={label} />
export function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (b: boolean) => void; label: string; hint?: string }) {
  return <label className="row justify-between"><span><span className="block">{label}</span>{hint && <span className="muted small block max-w-[56ch]">{hint}</span>}</span><input type="checkbox" role="switch" className="switch" checked={checked} onChange={e => onChange(e.target.checked)} /></label>
}
export function Chips({ options, value, onChange, multi, label }: { options: readonly (string | [string, string])[]; value: string | string[]; onChange: (v: any) => void; multi?: boolean; label: string }) {
  const on = (v: string) => (multi ? (value as string[]).includes(v) : value === v)
  return <div role="group" aria-label={label} className="flex flex-wrap gap-2">{options.map(o => { const [v, l] = typeof o === 'string' ? [o, o] : o
    return <button type="button" key={v} className="chip" aria-pressed={on(v)} onClick={() => onChange(multi ? (on(v) ? (value as string[]).filter(x => x !== v) : [...(value as string[]), v]) : on(v) ? '' : v)}>{l}</button> })}</div>
}
export function Stars({ value = 0, onChange, size = 18 }: { value?: number; onChange?: (n: number) => void; size?: number }) {
  if (!onChange) return value ? <span role="img" aria-label={`${value} out of 5`} className="inline-flex gap-0.5">{[1, 2, 3, 4, 5].map(i => <Star key={i} size={size} strokeWidth={1.3} color="var(--gold)" fill={i <= value ? 'var(--gold)' : 'none'} />)}</span> : null
  return <div role="group" aria-label="Rating" className="-ml-1.5 flex">{[1, 2, 3, 4, 5].map(i => <button type="button" key={i} aria-label={`${i} out of 5`} aria-pressed={value === i} className="p-1.5" onClick={() => onChange(value === i ? 0 : i)}><Star size={size + 4} strokeWidth={1.3} color="var(--gold)" fill={i <= value ? 'var(--gold)' : 'none'} /></button>)}</div>
}
export function Tabs({ tabs, value, onChange, label, icons }: { tabs: [string, string][]; value: string; onChange: (v: string) => void; label: string; icons?: Record<string, IconName> }) {
  const ref = useRef<HTMLDivElement>(null), [g, setG] = useState<{ x: number; w: number }>()
  useEffect(() => {
    const r = ref.current, f = () => { const a = r?.querySelector<HTMLElement>('[aria-selected=true]'); if (!r || !a) return; r.scrollLeft = a.offsetLeft - (r.clientWidth - a.offsetWidth) / 2; if (!icons) setG({ x: a.offsetLeft, w: a.offsetWidth }) }
    f(); const o = new ResizeObserver(f); if (r) o.observe(r); return () => o.disconnect()
  }, [value, !icons, tabs.length]) // eslint-disable-line
  return <div ref={ref} role="tablist" aria-label={label} className={cx('tabs mb-8', icons && 'pictured')}>{g && <i className="glider" style={{ width: g.w, transform: `translateX(${g.x}px)` }} />}{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={value === k} onClick={() => onChange(k)}>{icons?.[k] && <Ico n={icons[k]} size={30} sw={1.2} />}{l}</button>)}</div>
}
export const Meter = ({ value, max, label }: { value: number; max: number; label: string }) => <div className="meter" role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={Math.round(max)}><i style={{ width: `${max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0}%` }} /></div>

/* ---------- photos ---------- */
const urls = new Map<string, string>()
export function useBlobUrl(id?: string) {
  const [u, set] = useState(id ? urls.get(id) : undefined)
  useEffect(() => {
    let live = true
    if (!id) { set(undefined); return }
    if (urls.has(id)) { set(urls.get(id)); return }
    void getFile(id).then(f => { if (!f) return; if (!urls.has(id)) urls.set(id, URL.createObjectURL(f.blob)); if (live) set(urls.get(id)) })
    return () => { live = false }
  }, [id])
  return u
}
export function Photo({ id, alt, className }: { id?: string; alt: string; className?: string }) {
  const u = useBlobUrl(id)
  return u ? <img src={u} alt={alt} className={cx('object-cover', className)} loading="lazy" /> : <div className={cx('bg-beige', className)} aria-hidden />
}
export function PhotoField({ value, onChange, label = 'Photo' }: { value?: string; onChange: (id: string) => void; label?: string }) {
  const { toast } = useUI(), [busy, setBusy] = useState(false), id = useId()
  return (
    <div className="field"><span>{label}</span>
      <div className="flex items-center gap-3">
        {value && <Photo id={value} alt="" className="h-20 w-20 rounded-2xl" />}
        <label htmlFor={id} className="btn btn-quiet btn-sm focus-within:outline-2 focus-within:outline-gold"><ImagePlus size={16} strokeWidth={1.5} />{busy ? 'Saving photo' : value ? 'Replace' : 'Choose a photo'}
          <input id={id} type="file" accept="image/*" className="sr-only" disabled={busy} onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; setBusy(true); try { onChange(await putPhoto(f)) } catch (x: any) { toast(x.message) } setBusy(false) }} /></label>
        {value && <IconBtn label="Remove photo" onClick={() => onChange('')}><Trash2 size={17} strokeWidth={1.5} /></IconBtn>}
      </div>
    </div>
  )
}

/* ---------- record form ---------- */
export interface F { k: string; label: string; t?: 'text' | 'area' | 'date' | 'time' | 'number' | 'select' | 'photo' | 'stars' | 'chips' | 'multi' | 'check' | 'url'; opts?: readonly (string | [string, string])[]; req?: boolean; half?: boolean; hint?: string; ph?: string; min?: number; max?: number; step?: number | 'any'; show?: (v: any) => boolean }
export function RecForm({ title, fields, value, onSave, onClose, onDelete, saveLabel = 'Save', extra, check }: { title: string; fields: F[]; value: Partial<Rec>; onSave: (v: any) => void; onClose: () => void; onDelete?: () => void; saveLabel?: string; extra?: ReactNode; check?: (v: any) => string | undefined }) {
  const [v, set] = useState<any>(() => ({ ...value })), [err, setErr] = useState(''), { ask } = useUI()
  const up = (k: string, x: any) => { set((o: any) => ({ ...o, [k]: x })); setErr('') }
  const submit = () => {
    for (const f of fields) if (f.req && (!f.show || f.show(v)) && (v[f.k] === undefined || String(v[f.k]).trim() === '')) { setErr(`Please fill in “${f.label}”.`); return }
    const c = check?.(v); if (c) { setErr(c); return }
    const o = { ...v }
    for (const f of fields) if (f.t === 'number' && o[f.k] !== '' && o[f.k] !== undefined) o[f.k] = Number(o[f.k])
    // Photos replaced or removed while editing are cleaned up once the change is saved.
    for (const f of fields) if (f.t === 'photo' && value[f.k] && value[f.k] !== o[f.k]) delFile(value[f.k])
    onSave(o); onClose()
  }
  return (
    <Sheet title={title} onClose={onClose}>
      <form noValidate onSubmit={e => { e.preventDefault(); submit() }} className="grid grid-cols-2 gap-x-4 gap-y-4">
        {fields.filter(f => !f.show || f.show(v)).map((f, i) => {
          const c = f.half ? 'col-span-1' : 'col-span-2', x = v[f.k] ?? ''
          if (f.t === 'photo') return <div key={f.k} className={c}><PhotoField label={f.label} value={x} onChange={y => up(f.k, y)} /></div>
          if (f.t === 'stars') return <div key={f.k} className={cx('field', c)}><span>{f.label}</span><Stars value={+x || 0} onChange={y => up(f.k, y)} /></div>
          if (f.t === 'chips' || f.t === 'multi') return <div key={f.k} className={cx('field', c)}><span>{f.label}</span><Chips label={f.label} options={f.opts!} value={f.t === 'multi' ? x || [] : x} multi={f.t === 'multi'} onChange={y => up(f.k, y)} />{f.hint && <small className="muted">{f.hint}</small>}</div>
          if (f.t === 'check') return <label key={f.k} className={cx('flex items-center gap-3 py-1', c)}><Check label={f.label} checked={!!x} onChange={y => up(f.k, y)} /><span>{f.label}</span></label>
          return <Field key={f.k} label={f.label} hint={f.hint} className={c}>
            {f.t === 'area' ? <textarea className="input" value={x} placeholder={f.ph} onChange={e => up(f.k, e.target.value)} />
              : f.t === 'select' ? <Select value={x} options={f.opts!} onChange={y => up(f.k, y)} />
              : <Input type={f.t ?? 'text'} value={x} placeholder={f.ph} min={f.min} max={f.max} step={f.step ?? (f.t === 'number' ? 'any' : undefined)} inputMode={f.t === 'number' ? 'decimal' : undefined} autoFocus={i === 0 && !value.id && (!f.t || f.t === 'text')} onText={y => up(f.k, y)} />}
          </Field>
        })}
        {extra && <div className="col-span-2">{extra}</div>}
        {err && <p role="alert" className="col-span-2 text-wine">{err}</p>}
        <div className="col-span-2 mt-2 flex items-center justify-between gap-3">
          {onDelete ? <Button v="text" onClick={async () => { if (await ask({ title: 'Delete this?', body: 'It will be removed from this device.' })) { onDelete(); onClose() } }}>Delete</Button> : <span />}
          <Button type="submit">{saveLabel}</Button>
        </div>
      </form>
    </Sheet>
  )
}

/* ---------- page furniture ---------- */
/** The drawing at the head of each room. */
const ART: Record<string, MotifName> = { schedule: 'calendar', wellness: 'care', cycle: 'cycle', spiritual: 'spiritual', cinema: 'cinema', library: 'library', finances: 'finance', dates: 'calendar', memories: 'memories', review: 'review', pet: 'pet', work: 'work', settings: 'settings', habits: 'habits', wishes: 'wishlist', groceries: 'groceries', vision: 'memories' }
export function PageHead({ title, sub, children, motif }: { title: ReactNode; sub?: ReactNode; children?: ReactNode; motif?: MotifName | '' }) {
  const [, a, b] = location.hash.split('/'), m = motif ?? (a === 'wellness' && (b === 'walking' || b === 'workout') ? 'move' : ART[(a ?? '').split('?')[0]])
  return <header className="mb-7 lg:mb-9"><div className="flex items-start justify-between gap-4"><div className="min-w-0"><h1>{title}</h1>{sub && <p className="note mt-3 text-[1rem]">{sub}</p>}</div>{m && <Motif n={m} className="mt-1 max-sm:w-[5.2rem] lg:w-32" />}</div>{children && <div className="mt-5 flex flex-wrap gap-3">{children}</div>}</header>
}
export function Section({ title, action, children, className, note }: { title: string; action?: ReactNode; children: ReactNode; className?: string; note?: ReactNode }) {
  return <section className={cx('mt-12 first:mt-0', className)}><div className="mb-4 flex min-h-10 items-end justify-between gap-4"><h2>{title}</h2>{action}</div>{note && <p className="note mb-4">{note}</p>}{children}</section>
}
export function Empty({ title, children, action, pose = 'sit' }: { title: string; children?: ReactNode; action?: ReactNode; pose?: PekePose }) {
  return <div className="leaf pad flex flex-wrap items-center gap-x-7 gap-y-4"><Peke pose={pose} className="h-24 w-auto flex-none" /><div className="min-w-[14rem] flex-1"><h3>{title}</h3>{children && <p className="note mt-1.5">{children}</p>}{action && <div className="mt-4">{action}</div>}</div></div>
}
export const Loading = ({ what = 'Turning the page' }: { what?: string }) => <div className="flex items-center gap-4 py-16 text-soft" role="status"><Peke pose="peek" className="h-12 w-auto animate-pulse" /><span>{what}…</span></div>
export function PeriodNav({ label, onPrev, onNext, onToday }: { label: string; onPrev: () => void; onNext: () => void; onToday?: () => void }) {
  return <div className="flex items-center gap-1"><IconBtn label="Previous" onClick={onPrev}><ChevronLeft size={20} strokeWidth={1.5} /></IconBtn><h3 className="min-w-[10.5rem] text-center" aria-live="polite">{label}</h3><IconBtn label="Next" onClick={onNext}><ChevronRight size={20} strokeWidth={1.5} /></IconBtn>{onToday && <Button v="text" sm onClick={onToday}>Today</Button>}</div>
}
export function MonthGrid({ month, render, onPick, className, current = today(), label }: { month: string; render: (d: string) => ReactNode; onPick?: (d: string) => void; className?: (d: string) => string; current?: string; label?: (d: string) => string }) {
  const first = `${month}-01`, lead = dow(first), n = daysIn(month), cells = Math.ceil((lead + n) / 7) * 7
  return (
    <div>
      <div className="mb-1 grid grid-cols-7 text-center text-xs text-soft">{DOW.map(d => <span key={d}>{d}</span>)}</div>
      <div className="cal">{Array.from({ length: cells }, (_, i) => { const d = addDays(first, i - lead), out = d.slice(0, 7) !== month
        return <button type="button" key={d} disabled={!onPick} aria-label={label?.(d) ?? fmt(d, 'full')} aria-current={d === current ? 'date' : undefined} className={cx('cal-day', out && 'out', className?.(d))} onClick={() => onPick?.(d)}>
          <span className={cx('num grid h-6 w-6 flex-none place-items-center text-[0.9rem]', d === current && 'rounded-full')} style={d === current ? { background: '#681528', color: '#f8efe1' } : undefined}>{+d.slice(8)}</span>{render(d)}</button> })}</div>
    </div>
  )
}
export const useMonth = (init = today().slice(0, 7)) => { const [m, set] = useState(init); return { m, set, nav: <PeriodNav label={fmt(m, 'month')} onPrev={() => set(addMonths(m, -1))} onNext={() => set(addMonths(m, 1))} onToday={() => set(today().slice(0, 7))} /> } }
export const ExtLink = ({ href, children, className }: { href: string; children: ReactNode; className?: string }) => <a href={href} target="_blank" rel="noopener noreferrer" className={className ?? 'link'}>{children}</a>
