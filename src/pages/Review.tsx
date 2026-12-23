import { useState } from 'react'
import { Link } from 'react-router-dom'
import { type Book, type Session } from '../lib/books'
import { nightBefore, routinesOn, shiftOn, useToday, type Sleep } from '../lib/day'
import type { Walk } from '../lib/health'
import { get, put, useColl, useSettings } from '../lib/store'
import { money, monthTotals } from '../lib/money'
import { addDays, addMonths, daysIn, diffMin, dur, fmt, range } from '../lib/time'
import { AutoText, PageHead, PeriodNav, Photo, Section } from '../ui/kit'
import { Figures } from '../ui/charts'
import type { WorkoutLog } from '../data/programme'
import { Cover } from '../ui/Cover'
import { lastMonth } from './Memories'

const Q: [string, string][] = [['happy', 'What made me happy?'], ['proud', 'What am I proud of?'], ['improved', 'What improved?'], ['difficult', 'What was difficult?'], ['keep', 'What should I continue?'], ['change', 'What should I change?'], ['do', 'What would I like to do next month?']]
export default function Review() {
  const { day } = useToday(), s = useSettings(), [m, set] = useState(() => lastMonth(day)), notes = useColl('monthnotes'), r = notes.find(x => x.id === m) ?? { id: m }
  const walks = useColl<Walk>('walks').filter(w => w.date.startsWith(m)), wo = useColl<WorkoutLog>('workouts').filter(w => w.date.startsWith(m)), reads = useColl<Session>('reads').filter(x => x.date.startsWith(m)), books = useColl<Book>('books').filter(b => b.status === 'finished' && b.finished?.startsWith(m)), mem = useColl('memories').filter(x => x.date.startsWith(m)), films = useColl('films').filter(f => f.watched?.startsWith(m)), sleeps = useColl<Sleep>('sleeps').filter(x => x.kind === 'main' && x.end.startsWith(m)), days = useColl('days').filter(d => d.id.startsWith(m)); useColl('shifts'); useColl('tx'); useColl('moves'); useColl('routines')
  const ds = range(`${m}-01`, daysIn(m)).filter(d => d <= day), t = monthTotals(m), sum = (l: any[], k: string) => l.reduce((a, x) => a + (+x[k] || 0), 0), shifts = ds.filter(d => shiftOn(d)).length, grat = days.filter(d => d.grateful?.trim())
  const habits = new Map<string, { t: string; n: number; of: number }>(); for (const d of ds) for (const h of routinesOn(d)) { const x = habits.get(h.id) ?? { t: h.title, n: 0, of: 0 }; x.of++; if (get('days', d)?.done?.['r-' + h.id]) x.n++; habits.set(h.id, x) }
  const figs = ([[walks.length && dur(sum(walks, 'min')), 'walking'], [wo.length && String(wo.length), wo.length === 1 ? 'workout' : 'workouts'], [sum(reads, 'min') && dur(sum(reads, 'min')), 'reading'], [books.length && String(books.length), books.length === 1 ? 'book finished' : 'books finished'], [films.length && String(films.length), films.length === 1 ? 'film watched' : 'films watched'], [shifts && String(shifts), shifts === 1 ? 'shift' : 'shifts'], [sleeps.length && dur(sleeps.reduce((a, x) => a + diffMin(x.start, x.end), 0) / sleeps.length), 'average main sleep'], [mem.length && String(mem.length), mem.length === 1 ? 'memory' : 'memories']] as [any, string][]).filter(x => x[0]) as [string, string][]
  return <><PageHead title="Monthly Review" sub="No scores, no comparisons. Only a quiet look back, in your own words."><PeriodNav label={fmt(m, 'month')} onPrev={() => set(addMonths(m, -1))} onNext={() => m < day.slice(0, 7) && set(addMonths(m, 1))} /></PageHead>
    <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]"><div className="leaf pad"><h2>Letter from {fmt(m, 'month')}</h2><div className="mt-6 grid gap-7">{Q.map(([k, q]) => <label key={k} className="block"><span className="font-display text-[1.15rem] italic">{q}</span><AutoText key={m} lines={2} value={r[k] ?? ''} onSave={v => put('monthnotes', { ...get('monthnotes', m), id: m, [k]: v })} className="ruled mt-1" /></label>)}</div></div>
      <div><Cover name="lilies" className="hidden h-56 lg:block" /><div className="lg:mt-8"><h2 className="mb-4">What the month held</h2>{figs.length ? <Figures items={figs} /> : <p className="muted">The journal has no entries for {fmt(m, 'month')}. Your words are enough.</p>}
        {s.modules.finance && t.list.length > 0 && <p className="mt-5">{money(t.income)} came in, {money(t.expense)} went out{t.saved ? `, and ${money(t.saved)} was put aside` : ''}. <Link className="link" to="/finances/report">Open the money review</Link></p>}
        {habits.size > 0 && <><h3 className="mt-8">Habits</h3><ul className="rows mt-1">{[...habits.values()].map(h => <li key={h.t} className="row !py-2"><span className="flex-1">{h.t}</span><span className="muted">{h.n ? `${h.n} ${h.n === 1 ? 'time' : 'times'}` : 'resting this month'}</span></li>)}</ul></>}
        {books.length > 0 && <p className="mt-6"><span className="muted">Finished: </span>{books.map(b => b.title).join('; ')}.</p>}</div></div></div>
    {mem.some(x => x.photos?.length) && <Section title="Moments" action={<Link className="link" to="/memories">Open memories</Link>}><ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">{mem.flatMap(x => (x.photos ?? []).map((p: string) => <li key={p}><Photo id={p} alt={x.title ?? ''} className="aspect-square w-full rounded-2xl" /></li>)).slice(0, 12)}</ul></Section>}
    {grat.length > 0 && <Section title="You were grateful for"><ul className="measure grid gap-2">{grat.slice(0, 12).map(d => <li key={d.id} className="font-display text-lg italic">{d.grateful}<span className="muted small font-sans not-italic">, {fmt(d.id, 'short')}</span></li>)}</ul></Section>}
    <p className="note mt-12">Nights worked in {fmt(m, 'month')}: {ds.filter(d => nightBefore(addDays(d, 1))).length}. Whatever else happened, you carried those too.</p></>
}
