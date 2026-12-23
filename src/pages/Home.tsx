import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUp, Eye, EyeOff, MessageSquareText, Plus } from 'lucide-react'
import { bedTime, dayStart, dayType, effort, encouragement, eventsOn, greeting, isNight, lastSleepMin, mainSleep, nightBefore, patchDay, plan, shiftEnd, shiftOn, TYPE_LABEL, useDay, useToday, type Item } from '../lib/day'
import { litres, waterOn, walkGoal, walkOn } from '../lib/health'
import { del, put, setSettings, useColl, useSettings } from '../lib/store'
import { addDays, addMin, dur, fmt, hm, relDay } from '../lib/time'
import { visible } from '../nav'
import { AutoText, Button, Check, cx, IconBtn, Meter, useUI } from '../ui/kit'
import { Cover } from '../ui/Cover'
import { Peke } from '../ui/Peke'
import { SleepForm } from '../ui/SleepForm'
import { sessionById, type PlanRec } from '../data/programme'
import { phaseOn } from '../lib/cycle'
import { clearSample } from '../data/sample'

const W: Record<string, string> = { priorities: 'Three priorities', overview: 'Today at a glance', water: 'Water', movement: 'Movement', reflection: 'Daily reflection', sections: 'Rooms' }

export default function Home() {
  const s = useSettings(), { now, day } = useToday(), [edit, setEdit] = useState(false), [wake, setWake] = useState(false), { toast } = useUI()
  const w = shiftOn(day), t = dayType(day), wide = useWide()
  const order = [...s.widgets, ...Object.keys(W).filter(k => !s.widgets.includes(k))]
  const shown = order.filter(k => edit || !s.hiddenWidgets.includes(k))
  const body: Record<string, ReactNode> = { priorities: <Priorities day={day} />, overview: <Overview day={day} now={now} />, water: <Water day={day} now={now} />, movement: <Movement day={day} />, reflection: <Reflection day={day} />, sections: <Rooms /> }
  const move = (k: string, n: number) => { const o = [...order], i = o.indexOf(k), j = i + n; if (j < 0 || j >= o.length) return;[o[i], o[j]] = [o[j], o[i]]; setSettings({ widgets: o }) }
  const card = (k: string) => (
    <section key={k} aria-label={W[k]} className={cx(edit && 'rounded-sm outline outline-1 outline-offset-8 outline-line', edit && s.hiddenWidgets.includes(k) && 'opacity-50')}>
      {edit && <div className="mb-3 flex items-center justify-between"><span className="muted small">{W[k]}{s.hiddenWidgets.includes(k) && ', hidden'}</span><span className="flex"><IconBtn label={`Move ${W[k]} up`} onClick={() => move(k, -1)}><ArrowUp size={17} /></IconBtn><IconBtn label={`Move ${W[k]} down`} onClick={() => move(k, 1)}><ArrowDown size={17} /></IconBtn><IconBtn label={s.hiddenWidgets.includes(k) ? `Show ${W[k]}` : `Hide ${W[k]}`} onClick={() => setSettings({ hiddenWidgets: s.hiddenWidgets.includes(k) ? s.hiddenWidgets.filter(x => x !== k) : [...s.hiddenWidgets, k] })}>{s.hiddenWidgets.includes(k) ? <EyeOff size={17} /> : <Eye size={17} />}</IconBtn></span></div>}
      {body[k]}
    </section>
  )
  const status = w ? `${isNight(w) ? 'Night shift' : 'Shift'} from ${w.start} to ${w.end}` : TYPE_LABEL[t]
  const slept = lastSleepMin(day)
  const asleep = !!s.pendingSleep
  // Offer the waking button until this day's main sleep has been recorded.
  const canWake = asleep || !mainSleep(now.slice(0, 10))
  return (
    <>
      <header className="grid items-stretch gap-6 lg:grid-cols-[1fr_minmax(0,22rem)] lg:gap-12">
        <div className="order-2 flex flex-col justify-between gap-7 lg:order-1 lg:py-3">
          <div>
            <h1>{greeting(now, day, s.name)}</h1>
            <p className="mt-4 text-[1.05rem]">{fmt(day, 'full')}{day !== now.slice(0, 10) && <span className="muted">, still going past midnight</span>}</p>
            <p className="muted mt-1">{status}{w && nightBefore(day) ? ', after a night shift' : ''}{slept ? `. You slept ${dur(slept)}.` : '.'}</p>
          </div>
          <p className="font-display measure text-[1.35rem] leading-snug text-wine italic">{encouragement(day)}</p>
          <div className="flex flex-wrap items-center gap-3">
            {canWake && <Button onClick={() => setWake(true)}>I’m awake</Button>}
            {!asleep && <Button v={canWake ? 'quiet' : 'primary'} onClick={() => { setSettings({ pendingSleep: now }); toast('Sleep well. Tap “I’m awake” when you surface.', () => setSettings({ pendingSleep: '' })) }}>Going to sleep</Button>}
            <Button v="text" onClick={() => setEdit(!edit)}>{edit ? 'Done arranging' : 'Arrange this page'}</Button>
          </div>
        </div>
        <Cover className="order-1 h-40 sm:h-56 lg:order-2 lg:h-[21rem]" mascot />
      </header>
      {s.sample && <Guide />}
      {wide ? (
        <div className="mt-12 grid grid-cols-2 items-start gap-x-14 border-t border-line pt-12">{[0, 1].map(c => <div key={c} className="grid gap-12">{shown.filter((_, i) => i % 2 === c).map(card)}</div>)}</div>
      ) : <div className="mt-9 grid gap-11 border-t border-line pt-9">{shown.map(card)}</div>}
      {wake && <SleepForm waking onClose={() => setWake(false)} />}
    </>
  )
}
function useWide() { const q = '(min-width: 64rem)', [w, set] = useState(() => matchMedia(q).matches); useEffect(() => { const m = matchMedia(q), f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, []); return w }

function Guide() {
  const { toast } = useUI()
  return (
    <aside className="leaf pad mt-10 flex flex-wrap items-start gap-6"><Peke pose="read" className="h-24 w-auto" /><div className="min-w-[16rem] flex-1"><h2>This is a sample day</h2>
      <p className="note mt-2">A few example entries show how the journal feels when it is in use. Tick a priority, add a glass of water, or open a room. When you are ready, clear the examples and tell the journal about your own rhythm.</p>
      <div className="mt-5 flex flex-wrap gap-3"><Button onClick={() => { clearSample(); toast('The examples are gone. These pages are yours.') }}>Clear the examples</Button><Link className="btn btn-quiet" to="/welcome">Set up my journal</Link></div></div></aside>
  )
}

function Priorities({ day }: { day: string }) {
  const d = useDay(day), p = [0, 1, 2].map(i => d.priorities?.[i] ?? { text: '' }), [note, setNote] = useState<number | null>(null)
  const prev = useDay(addDays(day, -1)).priorities?.filter(x => x.text && !x.done) ?? []
  const up = (i: number, x: any) => patchDay(day, { priorities: p.map((q, j) => (j === i ? { ...q, ...x } : q)) })
  const empty = p.every(x => !x.text), all3 = p.every(x => x.text && x.done)
  return (
    <div className="leaf pad"><h2>Three priorities</h2>
      <ol className="mt-3">{p.map((x, i) => (
        <li key={i} className="border-b border-line py-2.5">
          <div className="flex items-center gap-3"><Check checked={!!x.done} label={`Priority ${i + 1} done`} onChange={v => up(i, { done: v })} />
            <AutoText aria-label={`Priority ${i + 1}`} value={x.text} placeholder={['The one that matters most', 'Something useful', 'Something kind'][i]} onSave={v => up(i, { text: v })} className={cx('ruled font-display !border-0 text-[1.2rem]', x.done && 'text-soft line-through decoration-gold decoration-1')} />
            <IconBtn label={`Note for priority ${i + 1}`} aria-expanded={note === i || !!x.note} onClick={() => setNote(note === i ? null : i)}><MessageSquareText size={17} strokeWidth={1.4} color={x.note ? 'var(--gold)' : undefined} /></IconBtn></div>
          {(note === i || x.note) && <div className="pl-10"><AutoText lines={1} aria-label={`Notes on priority ${i + 1}`} value={x.note ?? ''} placeholder="A note, if it helps" onSave={v => up(i, { note: v })} className="ruled small !min-h-9 !border-0 text-soft" /></div>}
        </li>))}</ol>
      {empty && prev.length > 0 ? <div className="mt-4 flex flex-wrap items-center gap-3"><span className="muted small">Yesterday’s page has {prev.length === 1 ? 'one thing' : `${prev.length} things`} you may still want.</span><Button v="text" sm onClick={() => patchDay(day, { priorities: [0, 1, 2].map(i => ({ text: prev[i]?.text ?? '', note: prev[i]?.note })) })}>Bring forward</Button></div>
        : <p className="muted small mt-4">{all3 ? 'All three, done. Enjoy the rest of your day.' : 'Whatever stays open can wait. It is only a page.'}</p>}
    </div>
  )
}

function Overview({ day, now }: { day: string; now: string }) {
  useColl('events'); useColl('routines'); useColl('plans'); useColl('nights'); const cyc = useColl('periods'), s = useSettings(), d = useDay(day)
  const items = plan(day), w = shiftOn(day), up = eventsUpcoming(day)
  const cur = items.filter(i => i.at && i.at <= now && (i.end ?? addMin(i.at, 30)) > now).map(i => i.id)
  const ph = s.cycle.on && s.cycle.onHome && !s.cycle.discreet && cyc.length ? phaseOn(day) : undefined
  return (
    <div><div className="flex items-baseline justify-between gap-4"><h2>Today at a glance</h2><Link className="link small" to="/schedule">Open schedule</Link></div>
      <p className="muted small mt-2">Your day {mainSleep(day) ? 'began' : 'usually begins'} around {hm(dayStart(day))}. {w ? `Work ends at ${hm(shiftEnd(w))}. ` : ''}Sleep fits well from about {hm(bedTime(day))}.</p>
      <ul className="mt-4 rows">{items.map(i => <ItemRow key={i.id} i={i} day={day} on={cur.includes(i.id)} done={!!d.done?.[i.id]} />)}</ul>
      {up.length > 0 && <p className="small mt-4 border-t border-line pt-4"><span className="muted">Coming up: </span>{up.map(e => `${e.title}, ${relDay(e.on, day).toLowerCase()}`).join('; ')}.</p>}
      {ph && <p className="small mt-3"><span className="muted">Cycle estimate: </span>day {ph.day}, {ph.name.toLowerCase()}.</p>}
    </div>
  )
}
const eventsUpcoming = (day: string) => { const o: any[] = []; for (let i = 1; i <= 7 && o.length < 3; i++) for (const e of eventsOn(addDays(day, i))) o.push({ ...e, on: addDays(day, i) }); return o.slice(0, 3) }
export function ItemRow({ i, day, on, done }: { i: Item; day: string; on?: boolean; done?: boolean }) {
  const d = useDay(day), tick = i.kind === 'plan' || i.kind === 'routine' || i.kind === 'appointment'
  const text = <><span className={cx(done && 'text-soft line-through decoration-1', i.kind === 'work' && 'text-wine')}>{i.title}</span>{i.optional && <span className="muted small">, optional</span>}{i.note && <span className="muted small block">{i.note}</span>}</>
  return (
    <li className="row !items-start !py-2.5"><span className={cx('num w-12 flex-none pt-1 text-[1rem]', on ? 'text-wine' : 'text-soft')}>{i.at ? hm(i.at) : 'Any'}</span>
      <span className="min-w-0 flex-1">{i.to ? <Link to={i.to} className="hover:text-wine">{text}</Link> : text}{on && <span className="small block text-wine">Now</span>}</span>
      {tick && <Check checked={!!done} label={`${i.title} done`} onChange={v => patchDay(day, { done: { ...d.done, [i.id]: v } })} />}</li>
  )
}

function Water({ day, now }: { day: string; now: string }) {
  useColl('water'); const s = useSettings(), v = waterOn(day), { toast } = useUI()
  return (
    <div><div className="flex items-baseline justify-between"><h2>Water</h2><Link className="link small" to="/wellness/hydration">Hydration bar</Link></div>
      <p className="mt-3 mb-3"><span className="num text-3xl">{litres(v)}</span><span className="muted"> of {litres(s.water.goal)}</span></p><Meter value={v} max={s.water.goal} label="Water today" />
      <div className="mt-4 flex flex-wrap gap-2">{s.water.cups.map(c => <Button key={c} v="quiet" sm onClick={() => { const r = put('water', { at: now, ml: c }); toast(`${c} ml added.`, () => del('water', r.id)) }}><Plus size={14} />{c} ml</Button>)}</div></div>
  )
}
function Movement({ day }: { day: string }) {
  useColl('walks'); useColl('workouts'); useSettings(); const plans = useColl<PlanRec>('plans').filter(p => p.date === day && p.status !== 'removed'), m = walkOn(day), g = walkGoal(day), e = effort(day), p = plans[0]
  const gentle = p && p.status === 'planned' && !e.ok && sessionById(p.session)?.kind !== 'gentle'
  return (
    <div><div className="flex items-baseline justify-between"><h2>Movement</h2><Link className="link small" to="/wellness/walking">Walking studio</Link></div>
      <p className="mt-3 mb-3"><span className="num text-3xl">{m} min</span><span className="muted"> walked, {g} would be lovely</span></p><Meter value={m} max={g} label="Walking today" />
      <p className="mt-4">{p?.status === 'done' ? `${p.title} is done. Well looked after.` : gentle ? <>{e.why} <Link className="link" to="/workout/play/R">Try Soft recovery instead</Link>, or simply rest.</> : p ? <><Link className="link" to={`/workout/play/${p.session}?plan=${p.id}`}>{p.title}</Link> is pencilled in for today.</> : e.ok ? <>No workout planned. <Link className="link" to="/wellness/workout">See the studio</Link> if you feel like moving.</> : e.why}</p></div>
  )
}
function Reflection({ day }: { day: string }) {
  const d = useDay(day)
  const q: [keyof typeof d & string, string, string][] = [['feeling', 'How am I feeling?', 'In a word, or in many'], ['need', 'What do I need today?', 'Rest, company, fresh air…'], ['grateful', 'One thing I am grateful for', 'It can be very small']]
  return <div className="leaf pad"><h2>Daily reflection</h2><div className="mt-4 grid gap-5">{q.map(([k, l, ph]) => <label key={k} className="block"><span className="font-display text-[1.08rem] italic">{l}</span><AutoText lines={2} value={(d[k] as string) ?? ''} placeholder={ph} onSave={v => patchDay(day, { [k]: v })} className="ruled mt-1" /></label>)}</div></div>
}
function Rooms() {
  const s = useSettings()
  return <div><h2>Rooms</h2><ul className="mt-3 grid grid-cols-1 gap-x-8 sm:grid-cols-2">{visible(s).filter(n => n.to !== '/').map(n => <li key={n.to} className="border-b border-line"><Link to={n.sub ? n.sub[0].to : n.to} className="group flex items-center gap-3 py-3"><n.icon size={18} strokeWidth={1.4} color="var(--gold)" /><span className="min-w-0"><span className="block leading-tight transition-colors group-hover:text-wine">{n.label}</span><span className="muted text-[0.82rem]">{n.about}</span></span></Link></li>)}</ul></div>
}
