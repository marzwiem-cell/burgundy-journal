import { useState } from 'react'
import { Pencil, Plus, Undo2 } from 'lucide-react'
import { patchDay, useDay, useToday } from '../lib/day'
import { doneOf, fullness, HABIT_ICONS, ownOn, parts, type Habit } from '../lib/habits'
import { del, put, useColl, useSettings, useSorted } from '../lib/store'
import { addDays, addMonths, daysIn, DOW, dow, fmt, range } from '../lib/time'
import { praise } from '../lib/words'
import { Garden, Ico } from '../ui/art'
import { burst } from '../ui/alive'
import { Button, Check, Chips, cx, Empty, Field, IconBtn, Input, PageHead, PeriodNav, Section, Sheet, useUI } from '../ui/kit'

const step = (g: number) => (g >= 100 ? 10 : g >= 15 ? 5 : 1)
/** Her own habits for a day: a tick, or a count that grows. */
export function OwnHabits({ d }: { d: string }) {
  useColl('habits'); const day = useDay(d), l = ownOn(d), { toast } = useUI()
  const set = (h: Habit, n: number) => { const was = doneOf(h, d); patchDay(d, { own: { ...day.own, [h.id]: Math.max(0, n) } }); if (was < 1 && n >= h.goal) { const w = praise('own'); if (w) toast(w) } }
  return <ul className="rows mt-2">{l.map(h => { const n = day.own?.[h.id] ?? 0, full = n >= h.goal, by = step(h.goal)
    return <li key={h.id} className="row !py-2.5"><Ico n={h.icon} size={26} sw={1.2} className={full ? 'text-gold' : 'text-wine'} /><span className={cx('min-w-0 flex-1', full && 'text-soft')}>{h.name}{h.goal > 1 && <span className="muted small block">{n} of {h.goal} {h.unit || 'times'}</span>}</span>
      {h.goal === 1 ? <Check checked={full} label={h.name} onChange={v => set(h, v ? 1 : 0)} /> : <>{n > 0 && <IconBtn label={`${h.name}: take ${by} away`} onClick={() => set(h, n - by)}><Undo2 size={17} /></IconBtn>}{full ? <Check checked label={h.name} onChange={() => set(h, 0)} /> : <Button v="quiet" sm aria-label={`${h.name}: add ${by}`} onClick={e => { if (n + by >= h.goal) burst(e.currentTarget); set(h, n + by) }}><Plus size={15} />{by}</Button>}</>}</li> })}</ul>
}
const Leaf = ({ v, label }: { v: number; label: string }) => <svg width="25" height="25" viewBox="0 0 24 24" role="img" aria-label={label} className="mx-auto"><path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16z" fill="var(--wine)" fillOpacity={v * .9} stroke="var(--rose)" strokeWidth="1.2" strokeOpacity={v ? 1 : .45} style={{ transition: 'fill-opacity .5s' }} /></svg>

function Form({ h, onClose }: { h: Partial<Habit>; onClose: () => void }) {
  const [v, set] = useState({ name: h.name ?? '', icon: h.icon ?? 'rose', goal: h.goal ?? 1, unit: h.unit ?? '', days: h.days?.length ? h.days : [0, 1, 2, 3, 4, 5, 6], gentle: h.gentle ?? false }), [err, setErr] = useState(''), { ask, toast } = useUI(), { day } = useToday()
  const save = () => { if (!v.name.trim()) return setErr('Give it a name.'); if (!v.days.length) return setErr('Choose at least one day.'); put<Habit>('habits', { from: day, order: String(Date.now()), ...h, ...v, name: v.name.trim(), unit: v.unit.trim(), goal: Math.min(9999, Math.max(1, Math.round(+v.goal) || 1)), days: v.days.length === 7 ? [] : v.days }); toast(h.id ? 'Saved.' : `${v.name.trim()} is in your habits.`); onClose() }
  return <Sheet title={h.id ? 'Edit habit' : 'A new habit'} onClose={onClose}><form noValidate className="-mx-1 grid gap-5 overflow-y-auto px-1 pb-1" onSubmit={e => { e.preventDefault(); save() }}>
    <Field label="Name"><Input value={v.name} maxLength={40} placeholder="Stretching, vitamins, a call home" onText={x => { set({ ...v, name: x }); setErr('') }} /></Field>
    <div className="field"><span>Symbol</span><div role="group" aria-label="Symbol" className="grid grid-cols-6 gap-2 sm:grid-cols-9">{HABIT_ICONS.map(([k, l]) => <button type="button" key={k} aria-label={l} aria-pressed={v.icon === k} onClick={() => set({ ...v, icon: k })} className={cx('grid aspect-square place-items-center rounded-full border transition-colors', v.icon === k ? 'border-rose bg-[var(--blush)] text-wine' : 'border-line text-soft')}><Ico n={k} size={23} sw={1.3} /></button>)}</div></div>
    <div className="field"><span>On these days</span><Chips multi label="On these days" value={v.days.map(String)} onChange={x => { set({ ...v, days: x.map(Number).sort() }); setErr('') }} options={DOW.map((d, i) => [String(i), d] as [string, string])} /></div>
    <div className="grid grid-cols-2 gap-4"><Field label="How much a day"><Input type="number" min={1} max={9999} value={v.goal} onText={x => set({ ...v, goal: x as any })} /></Field><Field label="Of what (optional)"><Input value={v.unit} maxLength={16} placeholder="pages, minutes" onText={x => set({ ...v, unit: x })} /></Field></div><p className="muted small -mt-3">Leave 1 for something you simply tick.</p>
    <label className="flex items-center gap-3"><Check label="Keep it on a gentle day" checked={v.gentle} onChange={x => set({ ...v, gentle: x })} />Keep it on a gentle day</label>
    {err && <p role="alert" className="text-wine">{err}</p>}
    <div className="flex items-center justify-between gap-3">{h.id ? <Button v="text" onClick={async () => { if (await ask({ title: 'Let this habit go?', body: 'It leaves your lists from today. The days behind you keep it.', yes: 'Let it go' })) { if (h.from === day) del('habits', h.id!); else put('habits', { ...h, until: day } as Habit); toast('Removed.', () => put('habits', h as Habit)); onClose() } }}>Remove</Button> : <span />}<Button type="submit">Save</Button></div></form></Sheet>
}
export default function Habits() {
  const { day } = useToday(), [m, setM] = useState(day.slice(0, 7)), [d, setD] = useState(day), [f, set] = useState<Partial<Habit> | null>(null), all = useSorted<Habit>('habits', 'order')
  useSettings(); useColl('days'); useColl('water'); useColl('walks'); useColl('skinsteps')
  const week = range(addDays(d, -6), 7), month = range(`${m}-01`, daysIn(m)).map(x => [x, x <= day ? fullness(x) : 0] as [string, number]), own = all.filter(h => ownOn(d).some(x => x.id === h.id) || week.some(x => doneOf(h, x) > 0)), live = all.filter(h => !h.until)
  const row = (k: string, label: string, icon: Habit['icon'], v: (x: string) => number) => <tr key={k} className="border-t border-line"><th scope="row" className="py-2.5 pr-2 text-left font-normal"><span className="flex items-center gap-2.5"><Ico n={icon} size={21} sw={1.3} className="text-wine max-sm:hidden" />{label}</span></th>{week.map(x => { const n = v(x); return <td key={x}><Leaf v={n} label={`${label}, ${fmt(x, 'dow')}: ${n >= 1 ? 'done' : n ? `${Math.round(n * 100)} percent` : 'open'}`} /></td> })}</tr>
  return <><PageHead title="Habits" sub="One stem for each day, and it blooms with whatever you did. A bare patch is only a day that went otherwise."><Button onClick={() => set({})}><Plus size={16} />New habit</Button></PageHead>
    <section className="leaf pad"><div className="flex flex-wrap items-center justify-between gap-3"><h2>The garden</h2><PeriodNav label={fmt(m, 'month')} onPrev={() => setM(addMonths(m, -1))} onNext={() => m < day.slice(0, 7) && setM(addMonths(m, 1))} /></div><div key={m} className="mt-3"><Garden days={month} today={day} /></div></section>
    <div className="mt-7 grid grid-cols-[minmax(0,1fr)] items-start gap-7 lg:grid-cols-[repeat(2,minmax(0,1fr))]"><section className="leaf pad"><div className="flex items-center justify-between gap-2"><h2>{d === day ? 'Today' : fmt(d, 'dow')}</h2><PeriodNav label={fmt(d, 'short')} onPrev={() => setD(addDays(d, -1))} onNext={() => d < day && setD(addDays(d, 1))} /></div>{ownOn(d).length ? <OwnHabits d={d} /> : <p className="note mt-3">Nothing of your own yet for this day. Add one small thing you would like to keep.</p>}</section>
      <section className="leaf pad"><h2>Seven days</h2><div className="mt-3 overflow-x-auto"><table className="w-full  text-center text-[0.92rem]"><thead><tr><td />{week.map(x => <th key={x} className={cx('pb-2 text-xs font-normal', x === day ? 'text-wine' : 'text-soft')}>{DOW[dow(x)].slice(0, 2)}<br />{+x.slice(8)}</th>)}</tr></thead><tbody>{parts(d).map(p => row(p.k, p.label, p.icon, x => parts(x).find(q => q.k === p.k)?.share ?? 0))}{own.map(h => row(h.id, h.name, h.icon, x => doneOf(h, x)))}</tbody></table></div></section></div>
    <Section title="My own habits">{live.length ? <ul className="rows border-y border-line">{live.map(h => <li key={h.id} className="row"><Ico n={h.icon} size={26} sw={1.2} className="text-wine" /><span className="flex-1">{h.name}<span className="muted small block">{h.days.length ? h.days.map(x => DOW[x]).join(', ') : 'Every day'}{h.goal > 1 && `, ${h.goal} ${h.unit || 'times'}`}</span></span><IconBtn label={`Edit ${h.name}`} onClick={() => set(h)}><Pencil size={17} strokeWidth={1.5} /></IconBtn></li>)}</ul> : <Empty title="Plant the first one" pose="peek" action={<Button v="quiet" onClick={() => set({})}>Add a habit</Button>}>Five minutes of stretching, a vitamin, a message to someone you love. Small is plenty.</Empty>}</Section>
    {f && <Form h={f} onClose={() => set(null)} />}</>
}
