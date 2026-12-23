import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { all, del, put, setSettings, useColl, useSettings } from '../lib/store'
import { shiftOn } from '../lib/day'
import { dow, DOW, fmt, range, today } from '../lib/time'
import { AutoText, Button, Chips, Field, Input, Meter, PhotoField, Select, Switch } from '../ui/kit'
import { Cover } from '../ui/Cover'
import { CoverPicker, CURRENCIES, Num, RoomSwitches, TZ } from './Settings'
import { addSample, clearSample } from '../data/sample'

const WALK: Record<string, { work: number; recovery: number; free: number; week: number }> = { new: { work: 15, recovery: 10, free: 30, week: 120 }, some: { work: 20, recovery: 10, free: 35, week: 150 }, regular: { work: 25, recovery: 15, free: 45, week: 180 } }
const two = 'grid gap-5 sm:grid-cols-2'
export default function Onboarding() {
  const s = useSettings(), go = useNavigate(), [i, set] = useState(0), steps: [string, string, ReactNode][] = [
    ['A little about you', 'Leave anything blank. It can all be changed later in Settings.', <You key="y" />], ['Work and rest', 'Your days are built from these times. Nothing here assumes an early start.', <Rhythm key="r" />], ['Movement', 'A starting point, chosen to feel easy. You decide when to do more.', <Move key="m" />],
    ['Care', 'Skin and water, the two smallest kindnesses.', <Care key="c" />], ['Private pages', 'Both are optional. Neither ever leaves this device.', <Quiet key="q" />], ['People to remember', 'Add a few birthdays now, or let them gather over time.', <People key="p" />], ['Make it yours', 'Choose a cover, and open only the rooms you want.', <Look key="l" />],
  ]
  const finish = () => { if (s.sample) clearSample(); setSettings({ onboarded: true }); go('/', { replace: true }) }
  const top = () => document.getElementById('welcome')?.scrollTo(0, 0)
  const move = (n: number) => { set(n); top() }
  return <main className="grid h-dvh lg:grid-cols-[minmax(0,2fr)_3fr]"><Cover className={i ? 'hidden lg:block' : 'h-[34dvh] lg:h-auto'} name={s.cover} mascot={!i} />
    <div id="welcome" className="overflow-y-auto"><div className="mx-auto flex min-h-full max-w-2xl flex-col justify-center px-6 py-10 sm:px-12">
      {i === 0 ? <div><h1>The Burgundy <i>Journal</i></h1><p className="measure mt-6 text-[1.1rem]">A planner that follows your life rather than the clock. It keeps your shifts, your rest, your health and the things you love in one private place, and asks for nothing in return.</p><div className="mt-9 flex flex-wrap gap-3"><Button onClick={() => move(1)}>{s.onboarded && !s.sample ? 'Go through the pages' : 'Set up my journal'}</Button>{s.onboarded ? <Button v="quiet" onClick={() => go('/')}>Back to my journal</Button> : <Button v="quiet" onClick={() => { addSample(); go('/', { replace: true }) }}>Look around first</Button>}</div><p className="muted small mt-8">Everything is kept in this browser only. There is no account.</p></div>
        : <div className="page-enter" key={i}><p className="muted small mb-2">{i} of {steps.length}</p><Meter value={i} max={steps.length} label="Welcome pages" /><h1 className="mt-7 !text-[2.6rem]">{steps[i - 1][0]}</h1><p className="note mt-3 mb-8 !text-base">{steps[i - 1][1]}</p>{steps[i - 1][2]}
          <div className="mt-10 flex items-center justify-between border-t border-line pt-6"><Button v="text" onClick={() => move(i - 1)}>Back</Button><div className="flex gap-3">{i < steps.length && <Button v="text" onClick={finish}>Finish now</Button>}<Button onClick={() => (i < steps.length ? move(i + 1) : finish())}>{i < steps.length ? 'Continue' : 'Open my journal'}</Button></div></div></div>}
    </div></div></main>
}
function You() {
  const s = useSettings()
  return <div className={two}><Field label="Your name" hint="Used only to greet you."><AutoText value={s.name} onSave={v => setSettings({ name: v.trim() })} /></Field><Field label="Profession"><AutoText value={s.profession} onSave={v => setSettings({ profession: v })} /></Field><PhotoField label="Profile photo" value={s.photo} onChange={v => setSettings({ photo: v })} /><span className="hidden sm:block" /><Field label="Time zone"><Select value={s.tz} onChange={v => setSettings({ tz: v })} options={TZ} /></Field><Field label="Currency"><Select value={s.currency} onChange={v => setSettings({ currency: v })} options={CURRENCIES} /></Field></div>
}
function Rhythm() {
  const s = useSettings(), t = (k: 'shiftStart' | 'shiftEnd' | 'wakeFree' | 'wakeWork' | 'wakeAfterNight', l: string) => <Field label={l}><Input type="time" value={s[k]} onText={v => v && setSettings({ [k]: v })} /></Field>, d0 = today(); useColl('shifts')
  return <><div className="grid grid-cols-2 gap-5 sm:grid-cols-3">{t('shiftStart', 'A shift usually starts')}{t('shiftEnd', 'and ends')}<Field label="Nights in a usual week"><Num value={s.nightsPerWeek} max={7} onSave={v => setSettings({ nightsPerWeek: +v || 0 })} /></Field>{t('wakeFree', 'I wake on free days')}{t('wakeWork', 'on days I work')}{t('wakeAfterNight', 'after a night shift')}</div>
    <div className="field mt-8"><span>Which of the next two weeks’ evenings do you work?</span><div className="grid grid-cols-7 gap-1.5">{range(d0, 14).map(d => { const w = shiftOn(d); return <button key={d} type="button" aria-pressed={!!w} aria-label={`${fmt(d, 'long')}${w ? ', working' : ''}`} className="chip !min-h-14 !px-0 text-center leading-tight" onClick={() => { if (w) del('shifts', w.id); else put('shifts', { date: d, start: s.shiftStart, end: s.shiftEnd, kind: s.shiftEnd <= s.shiftStart ? 'night' : 'day' }) }}><span className="block text-xs opacity-80">{DOW[dow(d)]}</span>{+d.slice(8)}</button> })}</div><small className="muted">Each one uses the times above. You can edit single shifts later.</small></div></>
}
function Move() {
  const s = useSettings()
  return <div className="grid gap-7"><div className="field"><span>Walking</span><Chips label="Walking" value={s.walk.level} onChange={v => v && setSettings({ walk: { level: v, ...WALK[v] } })} options={[['new', 'I rarely walk for its own sake'], ['some', 'Now and then'], ['regular', 'Most days']]} /><small className="muted">Suggested: {s.walk.work} minutes on working days, {s.walk.recovery} after a night, {s.walk.free} on free days.</small></div>
    <div className="field"><span>Workouts I would like in a week</span><Chips label="Workouts in a week" value={String(s.fit.perWeek)} onChange={v => v && setSettings({ fit: { perWeek: +v } })} options={['1', '2', '3', '4']} /><small className="muted">Beginner sessions at home, never placed after a night shift.</small></div>
    <Field label="Anything to be careful with?" hint="A sore knee, an old injury. This is a note for you. Please ask a doctor before starting if you have a health condition or are pregnant."><AutoText lines={2} value={s.fit.avoid} onSave={v => setSettings({ fit: { avoid: v } })} /></Field>
    <div className={two}><Field label="Height, cm"><Num value={s.heightCm} max={250} onSave={v => setSettings({ heightCm: v === '' ? '' : String(v) })} /></Field><Field label="Weight, kg"><Num value={s.weightKg} max={400} onSave={v => setSettings({ weightKg: v === '' ? '' : String(v) })} /></Field></div></div>
}
function Care() {
  const s = useSettings()
  return <div className="grid gap-7"><div className="field"><span>My skin is mostly</span><Chips label="Skin type" value={s.skin.type} onChange={v => setSettings({ skin: { type: v } })} options={['Dry', 'Oily', 'Combination', 'Normal', 'Sensitive', 'Not sure']} /></div><Field label="What I would like to look after"><AutoText value={s.skin.concerns} onSave={v => setSettings({ skin: { concerns: v } })} placeholder="Dryness after nights, for example" /></Field><Field label={`Water, ${(s.water.goal / 1000).toFixed(2).replace(/0$/, '')} litres a day`} hint="Around two litres suits many adults. Follow your doctor’s advice if it is different."><input type="range" min={1000} max={3500} step={50} value={s.water.goal} onChange={e => setSettings({ water: { goal: +e.target.value } })} /></Field></div>
}
function Quiet() {
  const s = useSettings(), ps = useColl('periods')
  return <div className="rows border-y border-line"><Switch label="Cycle Studio" hint="Track your cycle and how each phase feels" checked={s.cycle.on} onChange={v => setSettings({ cycle: { on: v } })} />{s.cycle.on && <div className="grid grid-cols-2 gap-5 border-t border-line py-5"><Field label="Last period began" hint="Optional"><Input type="date" max={today()} value={all('periods').map(p => p.start).sort().at(-1) ?? ''} onText={v => { const o = [...ps].sort((a, b) => a.start.localeCompare(b.start)).at(-1); if (v && v <= today()) put('periods', { ...(ps.length === 1 ? o : {}), start: v, end: undefined }) }} /></Field><Field label="Usual length, in days"><Num value={s.cycle.length} min={18} max={60} onSave={v => setSettings({ cycle: { length: +v || 28 } })} /></Field></div>}
    <Switch label="Spiritual Corner" hint="Adhkar, a digital misbaha, duas and reflections" checked={s.spirit.on} onChange={v => setSettings({ spirit: { on: v } })} />{s.spirit.on && <Switch label="Prayer tracker" hint="With a menstruation mode that puts prayer away completely when you need it to" checked={s.spirit.prayers} onChange={v => setSettings({ spirit: { prayers: v } })} />}</div>
}
function People() {
  const ev = useColl('events').filter(e => !e.sample && e.repeat === 'yearly'), [n, setN] = useState(''), [d, setD] = useState('')
  return <><form className="grid items-end gap-4 sm:grid-cols-[1fr_auto_auto]" onSubmit={e => { e.preventDefault(); if (n.trim() && d) { put('events', { title: n.trim(), date: d, kind: 'birthday', repeat: 'yearly', area: 'personal', remindDays: 3 }); setN(''); setD('') } }}><Field label="Whose birthday?"><Input value={n} onText={setN} placeholder="Mum’s birthday" /></Field><Field label="Date"><Input type="date" value={d} onText={setD} /></Field><Button type="submit" v="quiet" disabled={!n.trim() || !d}>Add</Button></form>{ev.length > 0 && <ul className="rows mt-6 border-y border-line">{ev.map(e => <li key={e.id} className="row !py-2"><span className="flex-1">{e.title}</span><span className="muted">{fmt(e.date, 'short')}</span><Button v="text" sm onClick={() => del('events', e.id)}>Remove</Button></li>)}</ul>}</>
}
function Look() {
  const s = useSettings()
  return <div className="grid gap-8"><div className="field"><span>Theme</span><Chips label="Theme" value={s.theme} onChange={v => v && setSettings({ theme: v })} options={[['ivory', 'Ivory'], ['evening', 'Evening'], ['auto', 'Follow my device']]} /></div><div className="field"><span>Cover picture</span><CoverPicker /></div><RoomSwitches /></div>
}
