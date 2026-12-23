import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { dayOf, dayStart, useToday } from '../lib/day'
import { litres, waterByDay, waterOn, type Drink } from '../lib/health'
import { del, put, setSettings, useColl, useSettings } from '../lib/store'
import { addDays, dow, DOW, fmt, hm, nowW, range } from '../lib/time'
import { Ico, Roll, Vase } from '../ui/art'
import { fall } from '../ui/alive'
import { praise } from '../lib/words'
import { Button, Chips, Field, IconBtn, Input, PageHead, Section, Select, Switch, useUI } from '../ui/kit'
import { Columns, Figures } from '../ui/charts'

const SHAPES: Record<string, { body: string; lip: string; top: number; bottom: number }> = {
  carafe: { body: 'M74 14h52v36c0 14 34 34 34 84v82c0 12-9 20-20 20H60c-11 0-20-8-20-20v-82c0-50 34-70 34-84z', lip: 'M70 14h60', top: 46, bottom: 234 },
  glass: { body: 'M44 26h112l-13 196c-1 8-7 14-15 14H72c-8 0-14-6-15-14z', lip: 'M41 26h118', top: 44, bottom: 234 },
  bottle: { body: 'M80 12h40v26c0 10 24 16 24 40v138c0 12-8 20-20 20H76c-12 0-20-8-20-20V78c0-24 24-30 24-40z', lip: 'M76 12h48', top: 44, bottom: 234 },
}
function Vessel({ k, share }: { k: string; share: number }) {
  const v = SHAPES[k] ?? SHAPES.carafe, y = v.bottom - (v.bottom - v.top) * Math.min(1, share)
  const wave = (o: number) => `M0 ${o}q25 -7 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V260H0Z`
  return (
    <svg viewBox="0 0 200 250" className="mx-auto h-[19rem] w-auto sm:h-[24rem]" role="img" aria-label={`${Math.round(share * 100)} percent of today’s water`}>
      <defs><clipPath id="v"><path d={v.body} /></clipPath></defs>
      <path d={v.body} fill="var(--leaf)" />
      <g clipPath="url(#v)"><g style={{ transform: `translateY(${share > 0 ? y : 250}px)`, transition: 'transform 1.4s cubic-bezier(.16,1,.3,1)' }}>
        <g style={{ animation: 'wave 7s linear infinite' }}><path d={wave(4)} fill="#cfe0de" opacity=".8" /></g><g style={{ animation: 'wave 5s linear infinite reverse' }}><path d={wave(7)} fill="#9fc0c1" opacity=".85" /></g></g>
        {[0.25, 0.5, 0.75].map(t => <path key={t} d={`M150 ${v.bottom - (v.bottom - v.top) * t}h14`} stroke="var(--gold)" strokeWidth="1" />)}</g>
      <path d={v.body} fill="none" stroke="var(--taupe)" strokeWidth="1.6" /><path d={v.lip} stroke="var(--gold)" strokeWidth="3" strokeLinecap="round" /><path d={k === 'carafe' ? 'M54 140c1-14 6-24 12-32' : 'M64 90v60'} stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".55" />
    </svg>)
}
export default function Hydration() {
  const s = useSettings(), all = useColl<Drink>('water'), { day } = useToday(), { toast } = useUI(), [amt, setAmt] = useState(''), [span, setSpan] = useState('week'), [back, setBack] = useState(day)
  const v = waterOn(day), by = waterByDay(), n = span === 'week' ? 7 : 30, days = range(addDays(day, 1 - n), n), logged = days.filter(d => by[d]), hist = all.filter(w => dayOf(w.at) === back).sort((a, b) => b.at.localeCompare(a.at))
  const pour = (ml: number, at: string, today: boolean) => { const r = put('water', { at, ml }), full = today && v < s.water.goal && v + ml >= s.water.goal; if (full) fall(14); toast((full && praise('water')) || `${ml < 1000 ? `${ml} ml` : litres(ml)} added.`, () => del('water', r.id)) }
  const add = (ml: number) => { if (!(ml > 0 && ml <= 5000)) { toast('Please enter between 1 and 5,000 ml.'); return } pour(Math.round(ml), back === day ? nowW() : dayStart(back), back === day); setAmt('') }
  return <><PageHead title="Hydration Bar" sub={`Your glass empties when you wake, not at midnight. Today’s began at ${hm(dayStart(day))}.`} />
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">{SHAPES[s.water.vessel] ? <Vessel k={s.water.vessel} share={v / Math.max(1, s.water.goal)} /> : <Vase ml={v} goal={s.water.goal} cup={s.water.cups[1] ?? 330} className="mx-auto h-[22rem] w-auto sm:h-[27rem]" />}
      <div><p><span className="num text-[clamp(3rem,2rem+4vw,5rem)]"><Roll v={litres(v)} /></span></p><p className="muted mt-3">{v >= s.water.goal ? 'You have had what you hoped for today. Drink more only if you are thirsty.' : `${litres(s.water.goal - v)} more would reach your goal of ${litres(s.water.goal)}.`}</p>
        <div className="mt-7 grid grid-cols-3 gap-3">{s.water.cups.map((c, i) => <Button key={i} onClick={() => { setBack(day); pour(c, nowW(), true) }} className="!flex-col !gap-1 !rounded-[26px] !py-4"><Ico n={(['cup', 'tumbler', 'bottle'] as const)[i] ?? 'drop'} size={30} sw={1.2} /><span className="num text-xl">{c}</span><span className="text-xs opacity-90">ml</span></Button>)}</div>
        <form className="mt-4 flex gap-3" onSubmit={e => { e.preventDefault(); setBack(day); add(+amt) }}><Input type="number" inputMode="numeric" min={1} max={5000} aria-label="Another amount in millilitres" placeholder="Another amount, in ml" value={amt} onText={setAmt} /><Button v="quiet" type="submit" disabled={!amt}><Plus size={16} />Add</Button></form></div></div>
    <Section title="Over time" action={<Chips label="Period" value={span} onChange={x => x && setSpan(x)} options={[['week', 'Week'], ['month', 'Month']]} />}><div className="leaf pad"><Columns label={`Litres per day, last ${n} days`} unit="L" target={s.water.goal / 1000} data={days.map(d => ({ label: n === 7 ? DOW[dow(d)] : String(+d.slice(8)), value: (by[d] ?? 0) / 1000, tip: fmt(d, 'dow') }))} /></div>
      <div className="mt-6"><Figures items={[[litres(logged.length ? Math.round(logged.reduce((t, d) => t + by[d], 0) / logged.length) : 0), 'average on recorded days'], [String(logged.length), `days recorded of ${n}`], [litres(Math.max(0, ...days.map(d => by[d] ?? 0))), 'fullest day']]} /></div></Section>
    <Section title="Daily history" action={<Input type="date" aria-label="Day" className="!w-auto" value={back} max={day} onText={x => x && setBack(x)} />}>
      {back !== day && <form className="mb-4 flex max-w-sm gap-3" onSubmit={e => { e.preventDefault(); add(+amt) }}><Input type="number" aria-label="Amount for this day in millilitres" placeholder={`Add to ${fmt(back, 'short')}, in ml`} value={amt} onText={setAmt} /><Button v="quiet" type="submit" disabled={!amt}>Add</Button></form>}
      {hist.length ? <ul className="rows max-w-lg">{hist.map(w => <li key={w.id} className="row !py-2"><span className="num w-14 text-soft">{hm(w.at)}</span><span className="flex-1">{w.ml} ml</span><IconBtn label={`Remove ${w.ml} ml`} onClick={() => { del('water', w.id); toast('Removed.', () => put('water', w)) }}><Trash2 size={16} strokeWidth={1.5} /></IconBtn></li>)}</ul> : <p className="muted">Nothing recorded {back === day ? 'yet today' : `on ${fmt(back, 'long')}`}.</p>}</Section>
    <Section title="Your bar" note="Needs differ with heat, activity and health. If a clinician has given you a fluid limit, follow that."><div className="grid max-w-2xl grid-cols-1 gap-5 sm:grid-cols-2">
      <Field label="Daily goal, in ml"><Input type="number" min={250} max={6000} step={50} defaultValue={s.water.goal} onBlur={e => { const x = Math.min(6000, Math.max(250, +e.target.value || 2000)); e.target.value = String(x); setSettings({ water: { goal: x } }) }} /></Field>
      <Field label="Vessel"><Select value={s.water.vessel} onChange={x => setSettings({ water: { vessel: x } })} options={[['vase', 'Vase of roses'], ['carafe', 'Carafe'], ['glass', 'Tall glass'], ['bottle', 'Bottle']]} /></Field>
      <div className="field sm:col-span-2"><span>Quick amounts, in ml</span><div className="grid grid-cols-3 gap-3">{s.water.cups.map((c, i) => <Input key={i} type="number" aria-label={`Quick amount ${i + 1}`} min={10} max={3000} defaultValue={c} onBlur={e => { const x = Math.min(3000, Math.max(10, +e.target.value || c)); e.target.value = String(x); setSettings({ water: { cups: s.water.cups.map((y, j) => (j === i ? x : y)) } }) }} />)}</div></div>
      <div className="sm:col-span-2"><Switch label="Gentle reminders" hint="Only between waking and your usual sleep, and only while the journal is open on your device." checked={s.water.remind} onChange={x => setSettings({ water: { remind: x } })} />{s.water.remind && <Field label="If I have not had anything for"><Select value={String(s.water.every)} onChange={x => setSettings({ water: { every: +x } })} options={[['60', '1 hour'], ['90', '1 hour 30'], ['120', '2 hours'], ['180', '3 hours']]} /></Field>}</div></div></Section></>
}
