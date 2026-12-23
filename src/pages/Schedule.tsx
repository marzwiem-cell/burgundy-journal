import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, Moon, Plus, Trash2 } from 'lucide-react'
import { bedTime, DEFAULT_TEMPLATES, dayStart, dayType, eventsOn, isNight, mainSleep, nightBefore, patchDay, plan, routinesOn, shiftOn, template, TYPE_LABEL, useDay, useToday, type Block, type DayType, type Shift, type Sleep } from '../lib/day'
import { del, get, put, setSettings, uid, useColl, useSettings, useSorted } from '../lib/store'
import { addDays, diffMin, dow, DOW, DOW_LONG, dur, fmt, hm, range, weekStart } from '../lib/time'
import { AutoText, Button, Check, Chips, Empty, Field, IconBtn, Input, MonthGrid, PageHead, PeriodNav, RecForm, Section, Select, Sheet, Tabs, useMonth, useUI, type F } from '../ui/kit'
import { Columns, Figures } from '../ui/charts'
import { SleepForm } from '../ui/SleepForm'
import { ItemRow } from './Home'
import { EventForm } from '../ui/EventForm'
import { planWeek, type PlanRec } from '../data/programme'

const SHIFT_F: F[] = [
  { k: 'date', label: 'Date the shift starts', t: 'date', req: true }, { k: 'start', label: 'Starts', t: 'time', half: true, req: true }, { k: 'end', label: 'Ends', t: 'time', half: true, req: true, hint: 'An earlier time means the next morning.' },
  { k: 'place', label: 'Where', half: true, ph: 'Optional' }, { k: 'note', label: 'Note', half: true, ph: 'Optional' },
]
const MARK: Record<DayType, string> = { work: 'var(--mark)', recovery: '#b98482', free: '#c9a35c' }
export const Dot = ({ t }: { t: DayType }) => <span className="inline-block h-2.5 w-2.5 flex-none rounded-full" style={{ background: MARK[t] }} />
export function ShiftForm({ value, onClose }: { value: Partial<Shift>; onClose: () => void }) {
  const s = useSettings(), { toast } = useUI()
  return <RecForm title={value.id ? 'Edit shift' : 'Add a shift'} fields={SHIFT_F} value={{ start: s.shiftStart, end: s.shiftEnd, ...value }} onClose={onClose} onDelete={value.id ? () => del('shifts', value.id!) : undefined}
    check={v => (v.start === v.end ? 'The start and end times are the same.' : undefined)} onSave={v => { put('shifts', { ...v, kind: isNight(v) ? 'night' : 'day' }); toast('Shift saved. The days around it have adjusted.') }} />
}

export default function Schedule() {
  const { tab = 'week' } = useParams(), go = useNavigate(), { day } = useToday(), [shift, setShift] = useState<Partial<Shift> | null>(null), [ev, setEv] = useState<any>(null), [open, setOpen] = useState<string | null>(null)
  useColl('events'); useColl('routines'); useColl('plans'); useColl('nights')
  return (
    <>
      <PageHead title="My Schedule" sub="Add your shifts and the rest arranges itself around them. Your days start when you wake up, whatever the clock says."><Button onClick={() => setShift({ date: day })}><Plus size={17} />Add a shift</Button><Button v="quiet" onClick={() => setEv({ date: day })}>Add an appointment</Button></PageHead>
      <Tabs label="Schedule" value={tab} onChange={k => go(`/schedule/${k}`)} tabs={[['week', 'Week'], ['month', 'Month'], ['sleep', 'Sleep'], ['templates', 'Day templates'], ['routines', 'Routines'], ['reset', 'Weekly reset']]} />
      {tab === 'week' && <Week day={day} onOpen={setOpen} />}
      {tab === 'month' && <MonthView day={day} onOpen={setOpen} />}
      {tab === 'sleep' && <SleepTab />}
      {tab === 'templates' && <Templates />}
      {tab === 'routines' && <Routines />}
      {tab === 'reset' && <Reset day={day} onShift={d => setShift({ date: d })} />}
      {open && <DaySheet d={open} onClose={() => setOpen(null)} onShift={setShift} onEvent={setEv} />}
      {shift && <ShiftForm value={shift} onClose={() => setShift(null)} />}
      {ev && <EventForm value={ev} onClose={() => setEv(null)} />}
    </>
  )
}
export function Legend() { return <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-soft">{(['work', 'recovery', 'free'] as DayType[]).map(t => <span key={t} className="inline-flex items-center gap-2"><Dot t={t} />{TYPE_LABEL[t]}</span>)}</p> }

function Week({ day, onOpen }: { day: string; onOpen: (d: string) => void }) {
  const [w, set] = useState(weekStart(day))
  return (
    <><PeriodNav label={`${fmt(w, 'short')} to ${fmt(addDays(w, 6), 'short')}`} onPrev={() => set(addDays(w, -7))} onNext={() => set(addDays(w, 7))} onToday={() => set(weekStart(day))} />
      <div className="leaf mt-5 overflow-hidden px-4 sm:px-6">{range(w, 7).map(d => {
        const t = dayType(d), s = shiftOn(d), extra = plan(d).filter(i => ['appointment', 'movement', 'film', 'routine'].includes(i.kind))
        return (
          <button key={d} onClick={() => onOpen(d)} className="grid w-full grid-cols-[4.2rem_1fr] items-start gap-x-4 border-t border-line py-4 text-left transition-colors first:border-0 hover:bg-beige/50 sm:grid-cols-[6rem_11rem_1fr] sm:gap-x-6">
            <span className={d === day ? 'text-wine' : ''}><span className="num block text-2xl">{+d.slice(8)}</span><span className="small">{DOW[dow(d)]}{d === day ? ', today' : ''}</span></span>
            <span><span className="flex items-center gap-2"><Dot t={t} />{TYPE_LABEL[t]}</span><span className="muted small mt-1 block">{s ? `${s.start} to ${s.end}` : ''}{nightBefore(d) ? <span className="block">Sleep until about {hm(dayStart(d))}</span> : ''}</span></span>
            <span className="col-start-2 mt-1 flex flex-wrap gap-2 sm:col-start-3 sm:mt-0">{extra.map(i => <span key={i.id} className="tag !whitespace-normal">{i.at && <b className="font-medium">{hm(i.at)}</b>}{i.title}</span>)}</span>
          </button>)
      })}</div><Legend /></>
  )
}
function MonthView({ day, onOpen }: { day: string; onOpen: (d: string) => void }) {
  const { m, nav } = useMonth(day.slice(0, 7))
  return <>{nav}<div className="mt-5"><MonthGrid month={m} current={day} onPick={onOpen} label={d => `${fmt(d, 'full')}, ${TYPE_LABEL[dayType(d)]}`} render={d => { const t = dayType(d), s = shiftOn(d), e = eventsOn(d)
    return <><span className="flex items-center gap-1.5 text-xs">{t !== 'free' && <Dot t={t} />}<span className="hidden truncate sm:inline">{s ? s.start : t === 'recovery' ? 'Rest' : ''}</span></span>{e.slice(0, 2).map(x => <span key={x.id} className="hidden truncate text-xs text-soft sm:block">{x.title}</span>)}{e.length > 0 && <span className="h-1 w-3 rounded-full sm:hidden" style={{ background: 'var(--gold)' }} />}</> }} /></div><Legend /></>
}

function DaySheet({ d, onClose, onShift, onEvent }: { d: string; onClose: () => void; onShift: (s: Partial<Shift>) => void; onEvent: (e: any) => void }) {
  const s = shiftOn(d), rec = useDay(d), auto: DayType = s ? 'work' : nightBefore(d) ? 'recovery' : 'free', slept = mainSleep(d)
  return (
    <Sheet title={fmt(d, 'long')} onClose={onClose}>
      <Field label="This day is"><Select value={rec.type ?? 'auto'} options={[['auto', `Automatic (${TYPE_LABEL[auto].toLowerCase()})`], ['work', TYPE_LABEL.work], ['recovery', TYPE_LABEL.recovery], ['free', TYPE_LABEL.free]]} onChange={v => patchDay(d, { type: v === 'auto' ? undefined : (v as DayType) })} /></Field>
      <div className="mt-4 flex flex-wrap gap-2">
        {s ? <Button v="quiet" sm onClick={() => onShift(s)}>Edit shift, {s.start} to {s.end}</Button> : <Button sm onClick={() => onShift({ date: d })}>Add a shift</Button>}
        <Button v="quiet" sm onClick={() => onEvent({ date: d })}>Add an appointment</Button>
      </div>
      <p className="muted small mt-4">{slept ? `Woke at ${hm(slept.end)} after ${dur(diffMin(slept.start, slept.end))}.` : `Likely to wake around ${hm(dayStart(d))}.`} Sleep fits well from about {hm(bedTime(d))}.</p>
      <ul className="rows mt-3">{plan(d).map(i => <ItemRow key={i.id} i={i} day={d} done={!!rec.done?.[i.id]} />)}</ul>
      {eventsOn(d).length > 0 && <div className="mt-3 flex flex-wrap gap-2">{eventsOn(d).map(e => <Button key={e.id} v="text" sm onClick={() => onEvent(e)}>Edit {e.title}</Button>)}</div>}
    </Sheet>
  )
}

function SleepTab() {
  const l = useSorted<Sleep>('sleeps', 'end', true), [f, set] = useState<Partial<Sleep> | null>(null), [add, setAdd] = useState(false), { day } = useToday(), s = useSettings()
  const days = range(addDays(day, -13), 14), per = (d: string, k?: string) => l.filter(x => x.end.slice(0, 10) === d && (!k || x.kind === k)).reduce((t, x) => t + diffMin(x.start, x.end), 0)
  const vals = days.map(d => per(d)).filter(Boolean), avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0
  return (
    <><div className="mb-6 flex justify-end"><Button onClick={() => setAdd(true)}><Moon size={16} strokeWidth={1.5} />Record sleep</Button></div>
      {l.length ? <>
        <Figures items={[[avg ? dur(avg) : 'None yet', 'average, last two weeks'], [l[0] ? `${hm(l[0].start)} to ${hm(l[0].end)}` : '', 'most recent'], [String(l.filter(x => x.kind === 'nap' && x.end >= days[0]).length), 'naps, last two weeks']]} />
        <div className="leaf pad mt-8"><Columns label="Hours of sleep by waking day, naps included" unit="h" target={s.sleepHours} data={days.map(d => ({ label: DOW[dow(d)][0], value: per(d) / 60, tip: fmt(d, 'dow'), sub: TYPE_LABEL[dayType(d)] }))} /></div>
        <Section title="History"><ul className="rows">{l.slice(0, 60).map(x => <li key={x.id}><button className="row w-full text-left hover:text-wine" onClick={() => set(x)}><span className="num w-16 text-lg">{dur(diffMin(x.start, x.end)).replace(' min', '').replace(' h', 'h')}</span><span className="flex-1">{fmt(x.end, 'dow')}<span className="muted small block">{hm(x.start)} to {hm(x.end)}{x.kind === 'nap' ? ', nap' : ''}{x.note ? `. ${x.note}` : ''}</span></span></button></li>)}</ul></Section>
      </> : <Empty pose="sleep" title="No sleep recorded yet">Use “Going to sleep” and “I’m awake” on Home, or add a night or a daytime sleep here. The journal uses it to start your day at the right moment.</Empty>}
      {f && <SleepForm value={f} onClose={() => set(null)} />}{add && <SleepForm onClose={() => setAdd(false)} />}</>
  )
}

function Templates() {
  const s = useSettings(), [t, setT] = useState<DayType>('work'), list = template(t), { ask, toast } = useUI()
  const save = (l: Block[]) => setSettings({ templates: { ...(s.templates ?? DEFAULT_TEMPLATES), [t]: l } })
  const up = (i: number, p: Partial<Block>) => save(list.map((b, j) => (j === i ? { ...b, ...p } : b)))
  const move = (i: number, n: number) => { const l = [...list]; if (!l[i + n]) return;[l[i], l[i + n]] = [l[i + n], l[i]]; save(l) }
  const anchors: [string, string][] = [['wake', 'after waking'], ...(t === 'work' ? [['shiftStart', 'the start of the shift'], ['shiftEnd', 'after the shift ends']] as [string, string][] : []), ['sleep', 'before sleep']]
  return (
    <><div className="flex flex-wrap items-center justify-between gap-4"><Chips label="Day type" value={t} onChange={v => v && setT(v)} options={[['work', TYPE_LABEL.work], ['recovery', TYPE_LABEL.recovery], ['free', TYPE_LABEL.free]]} />
      <Button v="text" onClick={async () => { if (await ask({ title: 'Restore the original template?', body: `Your changes to “${TYPE_LABEL[t]}” will be replaced.`, yes: 'Restore' })) { save(DEFAULT_TEMPLATES[t]); toast('Original template restored.') } }}>Restore original</Button></div>
      <p className="note mt-4">Times are set relative to your day, never to the clock. If you wake at three in the afternoon, everything moves with you.</p>
      <ul className="leaf mt-6 px-4 sm:px-6">{list.map((b, i) => (
        <li key={b.id} className="border-t border-line py-4 first:border-0"><div className="flex items-start gap-2"><div className="min-w-0 flex-1"><AutoText aria-label="Name" value={b.title} onSave={v => up(i, { title: v || 'Untitled' })} className="ruled font-display !min-h-9 text-lg" /><AutoText aria-label="Note" value={b.note ?? ''} placeholder="Note" onSave={v => up(i, { note: v })} className="ruled small !min-h-9 !border-0 text-soft" /></div>
          <span className="flex"><IconBtn label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={16} /></IconBtn><IconBtn label="Move down" disabled={i === list.length - 1} onClick={() => move(i, 1)}><ArrowDown size={16} /></IconBtn><IconBtn label={`Remove ${b.title}`} onClick={() => { save(list.filter((_, j) => j !== i)); toast('Removed.', () => save(list)) }}><Trash2 size={16} /></IconBtn></span></div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm"><Input type="number" step={15} aria-label="Minutes from the anchor" className="!w-24" value={Math.abs(b.offset)} onText={v => up(i, { offset: (b.anchor === 'sleep' ? -1 : b.offset < 0 ? -1 : 1) * Math.abs(+v || 0) })} /><span className="muted">min</span>
            {b.anchor === 'shiftStart' && <Select aria-label="Before or after" className="!w-28" value={b.offset < 0 ? 'b' : 'a'} options={[['b', 'before'], ['a', 'after']]} onChange={v => up(i, { offset: Math.abs(b.offset) * (v === 'b' ? -1 : 1) })} />}
            <Select aria-label="Relative to" className="!w-auto" value={b.anchor} options={anchors} onChange={v => up(i, { anchor: v as any, offset: v === 'sleep' ? -Math.abs(b.offset || 60) : Math.abs(b.offset) })} />
            <span className="muted ml-2">for</span><Input type="number" step={5} min={0} aria-label="Duration in minutes" className="!w-20" value={b.dur} onText={v => up(i, { dur: Math.max(0, +v || 0) })} /><span className="muted">min</span>
            <label className="ml-2 flex items-center gap-2"><Check label="Optional" checked={!!b.optional} onChange={v => up(i, { optional: v })} />Optional</label></div></li>))}</ul>
      <Button v="quiet" className="mt-5" onClick={() => save([...list, { id: uid(), title: 'Something new', anchor: 'wake', offset: 60, dur: 30 }])}><Plus size={16} />Add a moment</Button></>
  )
}

const ROUT_F: F[] = [
  { k: 'title', label: 'What is it?', req: true, ph: 'Water the plants' }, { k: 'on', label: 'Repeats', t: 'select', opts: [['types', 'On certain kinds of day'], ['days', 'On certain weekdays'], ['every', 'Every few days']] },
  { k: 'types', label: 'On these days', t: 'multi', opts: [['work', 'Working'], ['recovery', 'Recovery'], ['free', 'Free']], show: v => v.on === 'types' }, { k: 'days', label: 'On these weekdays', t: 'multi', opts: DOW.map((d, i) => [i as any, d]), show: v => v.on === 'days' },
  { k: 'every', label: 'Every how many days', t: 'number', half: true, min: 1, show: v => v.on === 'every' }, { k: 'from', label: 'Starting', t: 'date', half: true, show: v => v.on === 'every' },
  { k: 'time', label: 'At a fixed time', t: 'time', half: true, hint: 'Leave empty to follow your waking time.' }, { k: 'offset', label: 'Or minutes after waking', t: 'number', half: true }, { k: 'note', label: 'Note' },
]
function Routines() {
  const l = useColl('routines'), [f, set] = useState<any>(null), { day } = useToday()
  const when = (r: any) => (r.on === 'types' ? (r.types ?? []).map((t: DayType) => TYPE_LABEL[t].toLowerCase()).join(' and ') + ' days' : r.on === 'days' ? (r.days ?? []).map((i: number) => DOW_LONG[i]).join(', ') : `every ${r.every || 1} days`)
  return <><div className="mb-5 flex justify-end"><Button onClick={() => set({ on: 'types', types: ['free'], offset: 60, dur: 20, from: day, every: 3, days: [] })}><Plus size={16} />Add a routine</Button></div>
    {l.length ? <ul className="rows">{l.map(r => <li key={r.id} className="row"><button className="flex-1 text-left hover:text-wine" onClick={() => set(r)}>{r.title}<span className="muted small block first-letter:uppercase">{when(r)}, {r.time ? `at ${r.time}` : `about ${dur(r.offset || 0)} after waking`}</span></button>{routinesOn(day).some(x => x.id === r.id) && <span className="tag">Today</span>}</li>)}</ul>
      : <Empty title="No routines yet">A routine can follow the kind of day you are having, so it never lands in the middle of your sleep.</Empty>}
    {f && <RecForm title={f.id ? 'Edit routine' : 'New routine'} fields={ROUT_F} value={f} onClose={() => set(null)} onDelete={f.id ? () => del('routines', f.id) : undefined} check={v => (v.on === 'types' && !v.types?.length) || (v.on === 'days' && !v.days?.length) ? 'Choose at least one day.' : undefined} onSave={v => put('routines', { ...v, anchor: 'wake', offset: +v.offset || 0, dur: 20 })} />}</>
}

function Reset({ day, onShift }: { day: string; onShift: (d: string) => void }) {
  const [w, set] = useState(() => (dow(day) >= 4 ? addDays(weekStart(day), 7) : weekStart(day))), id = `w-${w}`, notes = useColl('weeks').find(x => x.id === id) ?? { id }, { toast } = useUI(), go = useNavigate(), s = useSettings()
  useColl<PlanRec>('plans')
  const save = (p: any) => put('weeks', { ...get('weeks', id), ...p, id }), days = range(w, 7), nights = days.filter(d => shiftOn(d)).length
  const planned = days.flatMap(d => plan(d).filter(i => i.kind === 'movement' && !i.note))
  const steps: [string, string, React.ReactNode][] = [
    ['shifts', 'Write in the shifts', <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">{days.map(d => { const x = shiftOn(d); return <button key={d} aria-pressed={!!x} className="chip !h-auto !px-2 !py-2 text-center" onClick={() => (x ? del('shifts', x.id) : put('shifts', { date: d, start: s.shiftStart, end: s.shiftEnd, kind: isNight({ start: s.shiftStart, end: s.shiftEnd } as any) ? 'night' : 'day' }))}><span className="block text-xs">{DOW[dow(d)]}</span><span className="num text-lg">{+d.slice(8)}</span><span className="block text-xs">{x ? x.start : 'Free'}</span></button> })}</div>],
    ['look', 'Look at the shape of the week', <p>{nights} {nights === 1 ? 'shift' : 'shifts'}, {days.filter(d => dayType(d) === 'recovery').length} recovery days and {days.filter(d => dayType(d) === 'free').length} free days. {days.map(d => eventsOn(d).map(e => `${e.title} on ${DOW_LONG[dow(d)]}`)).flat().join('. ')}</p>],
    ['move', 'Leave room for movement', <div className="flex flex-wrap items-center gap-3">{planned.length ? <span>{planned.length} planned this week.</span> : <><span className="muted">Nothing planned yet.</span><Button sm v="quiet" onClick={() => { const n = planWeek(w); toast(n ? `${n} sessions placed away from your night shifts.` : 'This week looks full of nights. Rest is a good plan.') }}>Suggest days</Button></>}</div>],
    ['joy', 'Choose one thing to look forward to', <AutoText aria-label="Something to look forward to" value={notes.joy ?? ''} onSave={v => save({ joy: v })} placeholder="A film, a call, a slow breakfast" />],
    ['let', 'Decide what can wait', <AutoText lines={2} aria-label="What can wait" value={notes.let ?? ''} onSave={v => save({ let: v })} placeholder="You do not have to carry all of it this week" />],
  ]
  return <><PeriodNav label={`Week of ${fmt(w, 'short')}`} onPrev={() => set(addDays(w, -7))} onNext={() => set(addDays(w, 7))} /><p className="note mt-3">Ten quiet minutes, whenever suits you. Skip any step you like.</p>
    <ol className="leaf mt-6 px-4 sm:px-6">{steps.map(([k, t, el]) => <li key={k} className="grid grid-cols-[auto_1fr] gap-x-4 border-t border-line py-5 first:border-0"><Check label={`${t} done`} checked={!!notes[k + 'Done']} onChange={v => save({ [k + 'Done']: v })} /><div className="min-w-0"><h3 className="mb-3">{t}</h3>{el}</div></li>)}</ol>
    <div className="mt-3 flex gap-3"><Button v="quiet" onClick={() => onShift(w)}>Add a shift with other hours</Button><Button v="text" onClick={() => go('/schedule/week')}>See the week</Button></div></>
}
