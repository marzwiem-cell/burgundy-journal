import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUp, Eye, EyeOff, MessageSquareText } from 'lucide-react'
import { bedTime, dayStart, dayType, effort, encouragement, eventsOn, greeting, isNight, lastSleepMin, mainSleep, nightBefore, patchDay, plan, shiftEnd, shiftOn, TYPE_LABEL, useDay, useToday, type Item } from '../lib/day'
import { litres, waterOn, walkGoal, walkOn } from '../lib/health'
import { del, put, setSettings, useColl, useSettings } from '../lib/store'
import { addDays, addMin, dur, fmt, hm, relDay } from '../lib/time'
import { visible } from '../nav'
import { AutoText, Button, Check, cx, IconBtn, Meter, useUI } from '../ui/kit'
import { Cover } from '../ui/Cover'
import { Peke } from '../ui/Peke'
import { Ico, LinkTile, Ring, Roll, Tile, Vase } from '../ui/art'
import { fall } from '../ui/alive'
import { SoundChip } from '../ui/Sounds'
import { gentleWord, praise } from '../lib/words'
import { ownOn, parts } from '../lib/habits'
import { OwnHabits } from './Habits'
import { SleepForm } from '../ui/SleepForm'
import { sessionById, type PlanRec } from '../data/programme'
import type { IconName } from '../data/icons'
import { phaseOn } from '../lib/cycle'
import { clearSample } from '../data/sample'

const W: Record<string, string> = { priorities: 'Three priorities', overview: 'Today at a glance', habits: 'My habits', water: 'Water', movement: 'Movement', reflection: 'Daily reflection', sections: 'Rooms' }
// On a gentle day only these stay on the page.
const ESSENTIAL = ['priorities', 'habits', 'water', 'reflection']

export default function Home() {
  const s = useSettings(), { now, day } = useToday(), d = useDay(day), [edit, setEdit] = useState(false), [wake, setWake] = useState(false), { toast } = useUI()
  const w = shiftOn(day), t = dayType(day), wide = useWide()
  const order = [...s.widgets, ...Object.keys(W).filter(k => !s.widgets.includes(k))]
  useColl('habits')
  const shown = order.filter(k => edit || (!s.hiddenWidgets.includes(k) && (!d.gentle || ESSENTIAL.includes(k)) && (k !== 'habits' || (s.modules.habits && ownOn(day).length > 0)) && (s.modules.wellness || (k !== 'water' && k !== 'movement'))))
  const body: Record<string, ReactNode> = { priorities: <Priorities day={day} />, overview: <Overview day={day} now={now} />, habits: <div className="leaf pad"><div className="flex items-baseline justify-between"><h2>My habits</h2><Link className="link small" to="/habits">Garden</Link></div>{ownOn(day).length ? <OwnHabits d={day} /> : <p className="note mt-3">Add a habit in its own room and it will wait for you here.</p>}</div>, water: <Water day={day} now={now} />, movement: <Movement day={day} />, reflection: <Reflection day={day} />, sections: <Rooms /> }
  const move = (k: string, n: number) => { const o = [...order], i = o.indexOf(k), j = i + n; if (j < 0 || j >= o.length) return;[o[i], o[j]] = [o[j], o[i]]; setSettings({ widgets: o }) }
  const card = (k: string) => (
    <section key={k} aria-label={W[k]} className={cx(edit && 'rounded-[24px] outline outline-1 outline-offset-8 outline-line', edit && s.hiddenWidgets.includes(k) && 'opacity-50')}>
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
          <p className="font-display measure text-[1.4rem] leading-snug text-wine italic">{d.gentle ? gentleWord(day) : encouragement(day)}</p>
          <div className="flex flex-wrap items-center gap-3">
            {canWake && <Button onClick={() => setWake(true)}>I’m awake</Button>}
            {!asleep && <Button v={canWake ? 'quiet' : 'primary'} onClick={() => { setSettings({ pendingSleep: now }); toast('Sleep well. Tap “I’m awake” when you surface.', () => setSettings({ pendingSleep: '' })) }}>Going to sleep</Button>}
            <button type="button" className="chip inline-flex items-center gap-2" aria-pressed={!!d.gentle} onClick={() => patchDay(day, { gentle: !d.gentle })}><Ico n="leaf" size={18} />{d.gentle ? 'Back to a full day' : 'Gentle day'}</button>
            <SoundChip />
          </div>
        </div>
        <Cover className="order-1 h-48 !rounded-[32px] sm:h-60 lg:order-2 lg:h-[22rem] lg:!rounded-[190px_190px_34px_34px]" mascot />
      </header>
      <Glance day={day} />
      {s.sample && <Guide />}
      {wide ? (
        <div className="mt-8 grid grid-cols-2 items-start gap-x-7">{[0, 1].map(c => <div key={c} className="grid gap-7">{shown.filter((_, i) => i % 2 === c).map(card)}</div>)}</div>
      ) : <div className="mt-6 grid gap-6">{shown.map(card)}</div>}
      <div className="mt-8 text-center"><Button v="text" onClick={() => setEdit(!edit)}>{edit ? 'Done arranging' : 'Arrange this page'}</Button></div>
      {wake && <SleepForm waking onClose={() => setWake(false)} />}
    </>
  )
}
/** The day in a row of rings. They fill as she goes; an empty one asks nothing. */
function Glance({ day }: { day: string }) {
  useSettings(); useColl('days'); useColl('water'); useColl('walks'); useColl('skinsteps')
  const l = parts(day)
  return l.length ? <nav aria-label="Today in rings" className="leaf mt-8 grid grid-cols-[repeat(auto-fit,minmax(4.2rem,1fr))] gap-y-3 px-2 py-4">{l.map(p => <Ring key={p.k} n={p.icon} label={p.label} share={p.share} to={p.to} />)}</nav> : null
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
  const empty = p.every(x => !x.text), { toast } = useUI(), all3 = p.every(x => x.text && x.done)
  return (
    <div className="leaf pad"><h2>Three priorities</h2>
      <ol className="mt-3">{p.map((x, i) => (
        <li key={i} className="border-b border-line py-2.5 last:border-0">
          <div className="flex items-center gap-3"><Check checked={!!x.done} label={`Priority ${i + 1} done`} onChange={v => { up(i, { done: v }); if (v && p.every((x, j) => x.text && (j === i || x.done))) { fall(); const w = praise('top3'); if (w) toast(w) } }} />
            <AutoText lines={1} aria-label={`Priority ${i + 1}`} value={x.text} placeholder={['The one that matters most', 'Something useful', 'Something kind'][i]} onSave={v => up(i, { text: v })} className={cx('ruled font-display !border-0 text-[1.2rem]', x.done && 'text-soft line-through decoration-gold decoration-1')} />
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
    <div className="leaf pad"><div className="flex items-baseline justify-between gap-4"><h2>Today at a glance</h2><Link className="link small" to="/schedule">Open schedule</Link></div>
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
  useColl('water'); const s = useSettings(), v = waterOn(day), { toast } = useUI(), cup = s.water.cups[1] ?? 330
  const add = (c: number) => { const r = put('water', { at: now, ml: c }), full = v < s.water.goal && v + c >= s.water.goal; if (full) fall(12); toast((full && praise('water')) || `${c} ml added.`, () => del('water', r.id)) }
  return (
    <div className="leaf pad"><div className="flex items-baseline justify-between"><h2>Water</h2><Link className="link small" to="/wellness/hydration">Hydration bar</Link></div>
      <div className="mt-2 grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] items-center gap-4"><Vase ml={v} goal={s.water.goal} cup={cup} className="mx-auto h-56 w-auto max-w-full" />
        <div><p className="mb-4"><span className="num text-4xl whitespace-nowrap"><Roll v={litres(v)} /></span><span className="muted block pt-1.5">of {litres(s.water.goal)}</span></p>
          <div className="grid justify-items-start gap-2">{s.water.cups.map((c, i) => <Button key={i} v={i === 1 ? 'primary' : 'quiet'} sm onClick={() => add(c)}><Ico n={(['cup', 'tumbler', 'bottle'] as const)[i] ?? 'drop'} size={18} />{c} ml</Button>)}</div></div></div></div>
  )
}
function Movement({ day }: { day: string }) {
  useColl('walks'); useColl('workouts'); useSettings(); const plans = useColl<PlanRec>('plans').filter(p => p.date === day && p.status !== 'removed'), m = walkOn(day), g = walkGoal(day), e = effort(day), p = plans[0]
  const gentle = p && p.status === 'planned' && !e.ok && sessionById(p.session)?.kind !== 'gentle'
  return (
    <div className="leaf pad"><div className="flex items-baseline justify-between"><h2>Movement</h2><Link className="link small" to="/wellness/walking">Walking studio</Link></div>
      <p className="mt-3 mb-3"><span className="num text-4xl"><Roll v={m} /> min</span><span className="muted"> walked, {g} would be lovely</span></p><Meter value={m} max={g} label="Walking today" />
      <p className="mt-4">{p?.status === 'done' ? `${p.title} is done. Well looked after.` : gentle ? <>{e.why} <Link className="link" to="/workout/play/R">Try Soft recovery instead</Link>, or simply rest.</> : p ? <><Link className="link" to={`/workout/play/${p.session}?plan=${p.id}`}>{p.title}</Link> is pencilled in for today.</> : e.ok ? <>No workout planned. <Link className="link" to="/wellness/workout">See the studio</Link> if you feel like moving.</> : e.why}</p></div>
  )
}
const MOOD: [IconName, string][] = [['Cheerful', 'Bright'], ['Calm', 'Calm'], ['Sensitive', 'Tender'], ['Tired', 'Tired'], ['Sad', 'Low']]
function Reflection({ day }: { day: string }) {
  const d = useDay(day)
  const q: [keyof typeof d & string, string, string][] = [['feeling', 'How am I feeling?', 'In a word, or in many'], ['need', 'What do I need today?', 'Rest, company, fresh air…'], ['grateful', 'One thing I am grateful for', 'It can be very small']]
  return <div className="leaf pad"><h2>Daily reflection</h2><div role="group" aria-label="My mood today" className="tiles mt-4">{MOOD.map(([n, l]) => <Tile key={l} n={n} label={l} on={d.mood === l} onChange={v => patchDay(day, { mood: v ? l : '' })} />)}</div><div className="mt-4 grid gap-5">{q.map(([k, l, ph]) => <label key={k} className="block"><span className="font-display text-[1.08rem] italic">{l}</span><AutoText lines={2} value={(d[k] as string) ?? ''} placeholder={ph} onSave={v => patchDay(day, { [k]: v })} className="ruled mt-1" /></label>)}</div></div>
}
function Rooms() {
  const s = useSettings()
  return <div className="leaf pad"><h2>Rooms</h2><nav aria-label="Rooms" className="tiles mt-4" style={{ ['--n' as any]: 3 }}>{visible(s).filter(n => n.to !== '/').map(n => <LinkTile key={n.to} n={n.icon} label={n.label} to={n.sub ? n.sub[0].to : n.to} />)}</nav></div>
}
