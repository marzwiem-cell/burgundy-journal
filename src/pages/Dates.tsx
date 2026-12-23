import { useState } from 'react'
import { Plus } from 'lucide-react'
import { eventsOn, useToday, type EventRec } from '../lib/day'
import { useColl, useSettings } from '../lib/store'
import { addDays, fmt, relDay } from '../lib/time'
import { Button, Chips, Empty, MonthGrid, PageHead, Section, useMonth } from '../ui/kit'
import { EventForm, KINDS } from '../ui/EventForm'
import { useNavigate } from 'react-router-dom'

/** The next date on or after `from` when this entry happens, within about a year. */
export function nextOn(e: EventRec, from: string): string | undefined {
  if (e.repeat === 'none') return e.date >= from ? e.date : undefined
  for (let i = 0, d = e.date > from ? e.date : from; i < 370; i++, d = addDays(d, 1)) if (eventsOn(d).some(x => x.id === e.id)) return d
}
export const years = (e: EventRec, d: string) => { const n = +d.slice(0, 4) - +e.date.slice(0, 4); return e.repeat === 'yearly' && n > 0 ? (e.kind === 'birthday' ? `turning ${n}` : `${n} ${n === 1 ? 'year' : 'years'}`) : '' }
export default function Dates() {
  const l = useColl<EventRec>('events'), { day } = useToday(), { m, nav } = useMonth(), [ev, set] = useState<any>(null), [k, setK] = useState(''), go = useNavigate(), s = useSettings(), kinds = KINDS.filter(x => l.some(e => e.kind === x[0]))
  const up = l.filter(e => !k || e.kind === k).map(e => ({ e, d: nextOn(e, day) })).filter((x): x is { e: EventRec; d: string } => !!x.d).sort((a, b) => (a.d + (a.e.time ?? '')).localeCompare(b.d + (b.e.time ?? ''))), past = l.filter(e => e.repeat === 'none' && e.date < day && (!k || e.kind === k)).sort((a, b) => b.date.localeCompare(a.date))
  return <><PageHead title="Important Dates" sub="The people and days you never want to miss."><Button onClick={() => set({ kind: 'birthday', repeat: 'yearly', date: day })}><Plus size={16} />Add a birthday</Button><Button v="quiet" onClick={() => set({ date: day })}>Another date</Button></PageHead>
    <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]"><div className="order-2 lg:order-1"><h2>Coming up</h2>{kinds.length > 1 && <div className="mt-4"><Chips label="Kind" value={k} onChange={setK} options={kinds} /></div>}
        {up.length ? <ul className="rows mt-4">{up.slice(0, 40).map(({ e, d }) => <li key={e.id}><button className="row w-full !items-start text-left hover:text-wine" onClick={() => set(e)}><span className="w-14 flex-none text-center"><span className="num block text-3xl">{+d.slice(8)}</span><span className="muted small">{fmt(d, 'short').split(' ')[1]}</span></span><span className="flex-1"><span className="font-display text-lg">{e.title}</span><span className="muted small block">{[relDay(d, day), e.time, years(e, d), KINDS.find(x => x[0] === e.kind)?.[1], e.place].filter(Boolean).join(', ')}</span>{e.note && <span className="small block">{e.note}</span>}</span></button></li>)}</ul> : <div className="mt-4"><Empty title="Nothing ahead yet">Start with the birthdays you always almost forget.</Empty></div>}</div>
      <div className="order-1 lg:order-2">{nav}<div className="mt-4"><MonthGrid month={m} current={day} onPick={d => { const x = eventsOn(d); set(x.length === 1 ? l.find(e => e.id === x[0].id) : { date: d }) }} label={d => `${fmt(d, 'full')}${eventsOn(d).map(e => `, ${e.title}`).join('')}`} render={d => <>{eventsOn(d).slice(0, 3).map(e => <span key={e.id} className="block truncate rounded-[5px] px-1 text-[0.7rem] leading-snug" style={{ background: e.kind === 'birthday' || e.kind === 'anniversary' ? '#681528' : 'var(--beige)', color: e.kind === 'birthday' || e.kind === 'anniversary' ? '#f8efe1' : 'var(--ink)' }}>{e.title}</span>)}{eventsOn(d).length > 3 && <span className="muted text-[0.68rem]">{eventsOn(d).length - 3} more</span>}</>} /></div><p className="note mt-4">Reminders appear while the journal is open on your device{s.notify ? '' : <>. You can also <button className="link" onClick={() => go('/settings/reminders')}>allow notifications</button></>}.</p></div></div>
    {past.length > 0 && <Section title="Passed"><ul className="rows">{past.slice(0, 30).map(e => <li key={e.id}><button className="row w-full !py-2 text-left hover:text-wine" onClick={() => set(e)}><span className="muted w-28 flex-none">{fmt(e.date)}</span><span>{e.title}</span></button></li>)}</ul></Section>}
    {ev && <EventForm value={ev} onClose={() => set(null)} />}</>
}
