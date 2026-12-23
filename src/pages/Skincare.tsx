import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { patchDay, useDay, useToday } from '../lib/day'
import { del, delFile, put, setSettings, useColl, useSettings, useSorted, type Rec } from '../lib/store'
import { addDays, addMonths, diffDays, dow, DOW, fmt, range, relDay } from '../lib/time'
import type { IconName } from '../data/icons'
import { Ico } from '../ui/art'
import { fall } from '../ui/alive'
import { praise } from '../lib/words'
import { AutoText, Button, Check, Chips, cx, Empty, Field, IconBtn, Input, PageHead, Photo, RecForm, Section, Select, Stars, Tabs, useUI, type F } from '../ui/kit'

export interface Product extends Rec { name: string; brand?: string; cat: string; photo?: string; actives?: string; bought?: string; opened?: string; expires?: string; pao?: number; low?: string; rating?: number; note?: string; done?: boolean }
const CATS = ['Cleanser', 'Toner', 'Essence', 'Serum', 'Moisturiser', 'Eye care', 'Sunscreen', 'Oil', 'Mask', 'Exfoliant', 'Lip care', 'Body care', 'Hair care', 'Make-up', 'Other']
const PF: F[] = [
  { k: 'name', label: 'Product name', req: true }, { k: 'brand', label: 'Brand', half: true }, { k: 'cat', label: 'Category', t: 'select', opts: CATS, half: true }, { k: 'photo', label: 'Photo', t: 'photo' }, { k: 'actives', label: 'Active ingredients', ph: 'As written on the label' },
  { k: 'bought', label: 'Bought on', t: 'date', half: true }, { k: 'opened', label: 'Opened on', t: 'date', half: true }, { k: 'expires', label: 'Printed expiry date', t: 'date', half: true }, { k: 'pao', label: 'Months after opening', t: 'number', half: true, min: 1, max: 60, hint: 'The number in the open-jar symbol, such as 12M.' },
  { k: 'low', label: 'Remind me to restock on', t: 'date', half: true }, { k: 'rating', label: 'My rating', t: 'stars', half: true }, { k: 'note', label: 'My notes', t: 'area' }, { k: 'done', label: 'Finished or no longer used', t: 'check' },
]
/** The earlier of the printed date and the period-after-opening date. */
export function bestBy(p: Product): string | undefined {
  let o: string | undefined
  if (p.opened && p.pao) { const m = addMonths(p.opened.slice(0, 7), +p.pao), last = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate(); o = `${m}-${String(Math.min(+p.opened.slice(8), last)).padStart(2, '0')}` }
  return [o, p.expires].filter(Boolean).sort()[0]
}
export const skinAlerts = (ps: Product[], d: string) => ps.filter(p => !p.done).flatMap(p => { const o: { p: Product; text: string }[] = [], u = bestBy(p); if (u && diffDays(d, u) <= 30) o.push({ p, text: u < d ? `was best before ${fmt(u)}` : `is best used by ${fmt(u)}` }); if (p.low && diffDays(d, p.low) <= 7) o.push({ p, text: p.low <= d ? 'is due for restocking' : `needs restocking ${relDay(p.low, d).toLowerCase()}` }); return o })

const LOOK: [RegExp, IconName][] = [[/remove|make.?up|cotton|micellar/i, 'cleanser'], [/clean|wash|foam/i, 'cleanser'], [/toner|essence|mist/i, 'toner'], [/serum|oil|vitamin|retin|acid/i, 'serum'], [/sun|spf/i, 'sunscreen'], [/mask/i, 'mask'], [/exfol|scrub|peel/i, 'exfoliant'], [/eye/i, 'eye'], [/lip/i, 'lips'], [/moist|cream|lotion|hydrat|body/i, 'moisturizer']]
/** A picture for a step or a product, guessed from its own name first and its category second. */
const lookOf = (...t: (string | undefined)[]): IconName => { for (const x of t) { const hit = x && LOOK.find(l => l[0].test(x)); if (hit) return hit[1] } return 'care' }
const Shot = ({ p, className }: { p: Product; className: string }) => p.photo ? <Photo id={p.photo} alt="" className={cx(className, 'rounded-2xl')} /> : <span className={cx(className, 'grid place-items-center rounded-2xl text-wine')} style={{ background: 'linear-gradient(160deg, var(--blush), var(--beige))' }}><Ico n={lookOf(p.cat, p.name)} size={34} sw={1.1} /></span>
export default function Skincare() {
  const { tab = 'routine' } = useParams(), go = useNavigate(), { day } = useToday(), ps = useColl<Product>('products'), al = skinAlerts(ps, day), [f, set] = useState<Partial<Product> | null>(null), { toast } = useUI()
  return <><PageHead title="Skincare Studio" sub="Your products, your order, your pace. The journal keeps track and leaves the choices to you." />
    <Tabs label="Skincare" icons={{ routine: 'cleanser', shelf: 'serum', journal: 'edit', about: 'rose' }} value={tab} onChange={k => go(`/wellness/skincare/${k}`)} tabs={[['routine', 'Routines'], ['shelf', 'My shelf'], ['journal', 'Skin journal'], ['about', 'About my skin']]} />
    {al.length > 0 && (tab === 'routine' || tab === 'shelf') && <ul className="leaf mb-8 px-5 py-3">{al.map((a, i) => <li key={i} className="py-1"><button className="link" onClick={() => set(a.p)}>{a.p.name}</button> {a.text}.</li>)}</ul>}
    {tab === 'routine' && <RoutineTab day={day} ps={ps} />}
    {tab === 'shelf' && <Shelf ps={ps} day={day} onEdit={set} />}
    {tab === 'journal' && <Journal day={day} />}
    {tab === 'about' && <About />}
    {f && <RecForm title={f.id ? 'Edit product' : 'Add a product'} fields={PF} value={{ cat: 'Cleanser', ...f }} onClose={() => set(null)} onDelete={f.id ? () => { del('products', f.id!); delFile(f.photo) } : undefined} onSave={v => { put('products', v); toast('Your shelf is up to date.') }} />}</>
}
const STARTER = { am: ['Cleanse', 'Moisturise', 'Sunscreen'], pm: ['Remove the day', 'Cleanse', 'Moisturise'] }
function RoutineTab({ day, ps }: { day: string; ps: Product[] }) {
  const { toast } = useUI(), all = useSorted('skinsteps', 'order'), d = useDay(day), days = useColl('days'), [edit, setEdit] = useState(false), week = range(addDays(day, -6), 7)
  const part = (k: 'am' | 'pm') => {
    const st = all.filter(s => s.part === k), done = d.skin?.[k] ?? {}
    const move = (i: number, n: number) => { const a = st[i], b = st[i + n]; if (!b) return; put('skinsteps', { ...a, order: b.order }); put('skinsteps', { ...b, order: a.order }) }
    const add = (t: string, i = st.length) => put('skinsteps', { part: k, title: t, order: String(Date.now() + i).padStart(15, '0') })
    return (
      <section className="leaf pad"><h2 className="flex items-center gap-3"><Ico n={k === 'am' ? 'sabah' : 'isha'} size={28} sw={1.2} className="text-gold" />{k === 'am' ? 'After waking' : 'Before sleep'}</h2><p className="muted small mt-1">{k === 'am' ? 'Your morning routine, at whatever hour morning comes.' : 'Your evening routine, even when the sun is up.'}</p>
        {st.length ? <ol className="mt-4 rows">{st.map((s, i) => { const p = ps.find(x => x.id === s.product)
          return <li key={s.id} className="row">{edit ? <div className="grid flex-1 grid-cols-[1fr_auto] gap-2"><AutoText aria-label="Step" value={s.title} onSave={v => put('skinsteps', { ...s, title: v || 'Step' })} /><span className="flex"><IconBtn label="Move up" disabled={!i} onClick={() => move(i, -1)}><ArrowUp size={15} /></IconBtn><IconBtn label="Move down" disabled={i === st.length - 1} onClick={() => move(i, 1)}><ArrowDown size={15} /></IconBtn><IconBtn label={`Remove ${s.title}`} onClick={() => del('skinsteps', s.id)}><Trash2 size={15} /></IconBtn></span><Select aria-label="Product" value={s.product ?? ''} onChange={v => put('skinsteps', { ...s, product: v })} options={[['', 'No product linked'], ...ps.filter(x => !x.done).map(x => [x.id, [x.brand, x.name].filter(Boolean).join(' ')] as [string, string])]} /></div>
            : <label className="flex flex-1 items-center gap-3"><span className={cx('grid h-11 w-11 flex-none place-items-center rounded-full transition-colors duration-500', done[s.id] ? 'text-[#fbf3e6]' : 'text-wine')} style={{ background: done[s.id] ? 'linear-gradient(150deg, #a13a4e, #5c1426)' : 'var(--blush)' }}><Ico n={lookOf(s.title, p?.cat)} size={25} sw={1.3} /></span><Check label={s.title} checked={!!done[s.id]} onChange={v => { patchDay(day, { skin: { ...d.skin, [k]: { ...done, [s.id]: v } } }); if (v && st.every(x => x.id === s.id || done[x.id])) { fall(12); const w = praise('care'); if (w) toast(w) } }} /><span className={cx('flex-1', done[s.id] && 'text-soft')}>{s.title}{p && <span className="muted small block">{[p.brand, p.name].filter(Boolean).join(' ')}</span>}</span>{p?.photo && <Photo id={p.photo} alt="" className="h-11 w-11 rounded-2xl" />}</label>}</li> })}</ol>
          : <div className="mt-4"><p className="note">No steps yet. Write your own, or begin with three simple ones you can rename.</p><Button v="quiet" sm className="mt-3" onClick={() => STARTER[k].forEach((t, i) => add(t, i))}>Use a simple start</Button></div>}
        {(edit || !st.length) && <Button v="text" sm className="mt-3" onClick={() => { setEdit(true); add('New step') }}><Plus size={15} />Add a step</Button>}
      </section>)
  }
  return <><div className="mb-4 flex justify-end"><Button v="text" onClick={() => setEdit(!edit)}>{edit ? 'Finish editing' : 'Edit routines'}</Button></div><div className="grid items-start gap-6 lg:grid-cols-2">{part('am')}{part('pm')}</div>
    <Section title="The past seven days" note="A record, not a score. Bare-faced days are fine too."><div className="leaf pad max-w-2xl overflow-x-auto"><table className="w-full text-center text-sm"><thead><tr><td />{week.map(x => <th key={x} className="muted py-2 font-normal">{DOW[dow(x)]}</th>)}</tr></thead><tbody>{(['am', 'pm'] as const).map(k => <tr key={k} className="border-t border-line"><th className="py-3 text-left font-normal">{k === 'am' ? 'After waking' : 'Before sleep'}</th>{week.map(x => { const n = all.filter(s => s.part === k).length, c = Object.values(days.find(r => r.id === x)?.skin?.[k] ?? {}).filter(Boolean).length; return <td key={x} title={`${c} of ${n} steps`}><span aria-label={`${c} of ${n} steps`} className="mx-auto block h-4 w-4 rounded-full border border-taupe" style={{ background: c ? `color-mix(in oklab, var(--wine) ${Math.max(25, Math.min(100, (c / Math.max(1, n)) * 100))}%, var(--leaf))` : undefined }} /></td> })}</tr>)}</tbody></table></div></Section></>
}
function Shelf({ ps, day, onEdit }: { ps: Product[]; day: string; onEdit: (p: Partial<Product>) => void }) {
  const [q, setQ] = useState(''), [c, setC] = useState(''), l = ps.filter(p => (!c || p.cat === c) && `${p.name} ${p.brand} ${p.actives}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => +!!a.done - +!!b.done || a.name.localeCompare(b.name))
  return <><div className="mb-6 flex flex-wrap gap-3"><Input aria-label="Search my shelf" placeholder="Search name, brand or ingredient" value={q} onText={setQ} className="!w-auto flex-1 basis-56" /><Select aria-label="Category" className="!w-auto" value={c} onChange={setC} options={[['', 'All categories'], ...CATS.map(x => [x, x] as [string, string])]} /><Button onClick={() => onEdit({})}><Plus size={16} />Add a product</Button></div>
    {l.length ? <ul className="grid gap-4 sm:grid-cols-2">{l.map(p => { const u = bestBy(p); return <li key={p.id} className={cx('leaf px-4', p.done && 'opacity-60')}><button onClick={() => onEdit(p)} className="flex w-full gap-4 py-4 text-left"><Shot p={p} className="h-24 w-20 flex-none" /><span className="min-w-0"><span className="font-display block text-lg leading-tight">{p.name}</span><span className="muted small block">{[p.brand, p.cat].filter(Boolean).join(', ')}</span>{p.actives && <span className="small mt-1 block truncate">{p.actives}</span>}<span className="mt-1 block"><Stars value={p.rating} size={14} /></span>{u && !p.done && <span className={cx('small', u < day ? 'text-wine' : 'muted')}>{u < day ? 'Past' : 'Best by'} {fmt(u)}</span>}{p.done && <span className="muted small">Finished</span>}</span></button></li> })}</ul>
      : <Empty title={ps.length ? 'Nothing matches' : 'Your shelf is empty'}>{ps.length ? 'Try another word or category.' : 'Add what you already own. The journal will keep an eye on opening and expiry dates.'}</Empty>}</>
}
function Journal({ day }: { day: string }) {
  const l = useSorted('skinlog', 'date', true), [f, set] = useState<any>(null), [cmp, setCmp] = useState<string[]>([]), ph = l.filter(x => x.photo)
  const FF: F[] = [{ k: 'date', label: 'Date', t: 'date', req: true, half: true }, { k: 'comfort', label: 'How comfortable is it?', t: 'stars', half: true }, { k: 'signs', label: 'What I notice', t: 'multi', opts: ['Calm', 'Glowing', 'Dry', 'Oily', 'Breakouts', 'Redness', 'Itching', 'Sensitive'] }, { k: 'photo', label: 'Photograph (optional)', t: 'photo' }, { k: 'note', label: 'Notes', t: 'area' }]
  const pick = cmp.map(i => ph.find(p => p.id === i)).filter(Boolean).sort((a: any, b: any) => a.date.localeCompare(b.date)) as Rec[]
  return <><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p className="note">Photographs stay on this device. They are for your eyes and nobody’s standard.</p><Button onClick={() => set({ date: day, signs: [] })}><Plus size={16} />Add an entry</Button></div>
    {ph.length > 1 && <Section title="Side by side" note="Choose any two photographs."><div className="flex gap-2 overflow-x-auto pb-2">{ph.map(p => <button key={p.id} aria-pressed={cmp.includes(p.id)} aria-label={`Photo from ${fmt(p.date)}`} onClick={() => setCmp(c => (c.includes(p.id) ? c.filter(x => x !== p.id) : [...c.slice(-1), p.id]))} className={cx('flex-none rounded-2xl outline-offset-2', cmp.includes(p.id) && 'outline-2 outline-wine')}><Photo id={p.photo} alt="" className="h-20 w-16 rounded-2xl" /></button>)}</div>
      {pick.length === 2 && <div className="mt-4 grid max-w-2xl grid-cols-2 gap-3">{pick.map((p, i) => <figure key={p.id}><Photo id={p.photo} alt={i ? 'After' : 'Before'} className="aspect-[4/5] w-full rounded-2xl" /><figcaption className="small mt-2">{i ? 'After' : 'Before'}, {fmt(p.date)}</figcaption></figure>)}</div>}</Section>}
    {l.length ? <ul className="mt-6 rows">{l.map(x => <li key={x.id}><button className="row w-full text-left" onClick={() => set(x)}>{x.photo && <Photo id={x.photo} alt="" className="h-16 w-14 rounded-2xl" />}<span className="flex-1">{fmt(x.date, 'long')}<span className="muted small block">{(x.signs ?? []).join(', ')}</span>{x.note && <span className="small block">{x.note}</span>}</span><Stars value={x.comfort} size={14} /></button></li>)}</ul> : <Empty title="A first page for your skin">Note how it feels now and then, especially when you change a product or a season.</Empty>}
    {f && <RecForm title={f.id ? 'Edit entry' : 'New skin entry'} fields={FF} value={f} onClose={() => set(null)} onDelete={f.id ? () => { del('skinlog', f.id); delFile(f.photo) } : undefined} onSave={v => put('skinlog', v)} />}</>
}
function About() {
  const s = useSettings().skin
  return <div className="grid max-w-2xl gap-6"><p className="note">Fill in only what you know about yourself. The journal never guesses a skin type or recommends a treatment. For a skin concern that worries you, a pharmacist or dermatologist is the right person to ask.</p>
    <div className="field"><span>How I would describe my skin</span><Chips label="Skin" value={s.type} onChange={v => setSettings({ skin: { type: v } })} options={['Dry', 'Oily', 'Combination', 'Balanced', 'Sensitive', 'It changes', 'I am not sure']} /></div>
    <Field label="What I would like to look after"><AutoText lines={2} value={s.concerns} onSave={v => setSettings({ skin: { concerns: v } })} /></Field><Field label="Allergies, reactions and things to avoid"><AutoText lines={3} value={s.notes} onSave={v => setSettings({ skin: { notes: v } })} /></Field></div>
}
