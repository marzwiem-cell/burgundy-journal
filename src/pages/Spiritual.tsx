import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Pause, Play, Plus, RotateCcw, Undo2 } from 'lucide-react'
import { ADHKAR, ayahUrl, type Dhikr } from '../data/adhkar'
import { patchDay, useDay, useNow } from '../lib/day'
import { METHODS, PRAYERS, prayerTimes } from '../lib/prayer'
import { del, get, put, setSettings, useColl, useRec, useSettings, useSorted, type Rec } from '../lib/store'
import { addDays, fmt, hm } from '../lib/time'
import { AutoText, Button, Chips, cx, Empty, ExtLink, Field, IconBtn, Input, Loading, Meter, MonthGrid, PageHead, PeriodNav, RecForm, Section, Select, Switch, Tabs, useMonth, useUI, type F } from '../ui/kit'
import { Figures } from '../ui/charts'
import { Ico, LinkTile, Roll, Strand, Tile } from '../ui/art'
import { burst, fall } from '../ui/alive'
import { adhkarDone } from '../lib/habits'
import { praise } from '../lib/words'
import type { IconName } from '../data/icons'
const Mushaf = lazy(() => import('./Mushaf'))
const PICS: Record<string, IconName> = { prayer: 'spiritual', adhkar: 'sabah', misbaha: 'mesbaha', istighfar: 'istighfar', quran: 'quran', writing: 'dua', preferences: 'settings' }

export default function Spiritual() {
  const s = useSettings(), rest = s.spirit.pause, showPrayer = s.spirit.prayers, { tab = showPrayer ? 'prayer' : 'adhkar' } = useParams(), go = useNavigate()
  const tabs: [string, string][] = [...(showPrayer ? [['prayer', rest ? 'Rest' : 'Prayer'] as [string, string]] : []), ['adhkar', 'Morning and evening'], ['misbaha', 'Misbaha'], ['istighfar', 'Istighfar'], ['quran', 'Qur’an'], ['writing', 'Duas and reflections'], ['preferences', 'Preferences']]
  return <><PageHead title="Spiritual Corner" sub="A quiet place, whatever the hour. Nothing here is measured against anyone, including yesterday’s you." />
    <Tabs label="Spiritual" icons={{ ...PICS, prayer: rest ? 'cycle' : 'spiritual' }} value={tab === 'mushaf' ? 'quran' : tab} onChange={k => go(`/spiritual/${k}`)} tabs={tabs} />
    {tab === 'prayer' && (rest ? <Resting /> : <Prayer />)}{tab === 'adhkar' && <Adhkar />}{tab === 'misbaha' && <Counter key="m" kind="misbaha" />}{tab === 'istighfar' && <Counter key="i" kind="istighfar" />}{tab === 'quran' && <Quran />}{tab === 'mushaf' && <Suspense fallback={<Loading what="Opening the Qur’an" />}><Mushaf /></Suspense>}{tab === 'writing' && <Writing />}{tab === 'preferences' && <Preferences />}</>
}

/* ---------- prayer ---------- */
function RestSwitch() {
  const s = useSettings(), { toast } = useUI()
  return <Switch checked={s.spirit.pause} onChange={v => { setSettings({ spirit: { pause: v } }); toast(v ? 'Menstruation mode is on. Prayer and its reminders are put away.' : 'Prayer is back on your page.') }} label="Menstruation mode" hint="Puts away prayer times, tracking and reminders until you turn it off. Nothing is counted as missed. Dhikr, duas and reflections stay open." />
}
function Resting() {
  const go = useNavigate()
  return <div className="max-w-3xl"><Empty title="Prayer is resting for now" pose="sleep" action={<div className="flex flex-wrap gap-3"><Button onClick={() => go('/spiritual/adhkar')}>Open the adhkar</Button><Button v="quiet" onClick={() => go('/spiritual/misbaha')}>Open the misbaha</Button></div>}>There is nothing to make up here and nothing to track. Come back to this page whenever you are ready.</Empty><Remembrance /><div className="leaf mt-7 px-5 sm:px-7"><RestSwitch /></div></div>
}
/** Morning and evening words, and the two counters, each behind its own picture. */
function Remembrance() {
  const d = useNow().slice(0, 10), s = useSettings(); useColl('days'); useColl('counters')
  const st = (w: When) => (adhkarDone(d, w) ? 'Complete' : `${s.spirit[w].length} to read`), n = (k: string) => get('counters', k)?.count ?? 0
  return <section className="leaf pad mt-7"><h2>Remembrance</h2><div className="tiles mt-4" style={{ ['--n' as any]: 2 }}><LinkTile wide n="sabah" label="Morning adhkar" sub={st('morning')} to="/spiritual/adhkar?w=morning" /><LinkTile wide n="masaa" label="Evening adhkar" sub={st('evening')} to="/spiritual/adhkar?w=evening" /><LinkTile wide n="mesbaha" label="Misbaha" sub={n('misbaha') ? `${n('misbaha')} so far` : 'Pearls to count on'} to="/spiritual/misbaha" /><LinkTile wide n="istighfar" label="Istighfar" sub={n('istighfar') ? `${n('istighfar')} so far` : 'A quiet return'} to="/spiritual/istighfar" /></div></section>
}
/** Pages read with each prayer. */
function QuranTiles({ d }: { d: string }) {
  const s = useSettings(), day = useDay(d), { toast } = useUI(), per = s.spirit.qPages, n = PRAYERS.filter(p => day.quran?.[p.id]).length
  return <><div className="tiles">{PRAYERS.map(p => <Tile key={p.id} n="quran" label={p.name} sub={`${per} ${per === 1 ? 'page' : 'pages'}`} aria={`${per} ${per === 1 ? 'page' : 'pages'} of Qur’an with ${p.name}`} on={!!day.quran?.[p.id]} onChange={v => { patchDay(d, { quran: { ...day.quran, [p.id]: v } }); if (v && n === 4) { fall(12); const w = praise('quran'); if (w) toast(w) } }} />)}</div><div className="mt-4"><Meter value={n} max={5} label="Qur’an pages today" /></div></>
}
function Prayer() {
  const now = useNow(), t0 = now.slice(0, 10), [d, setD] = useState(t0), day = useDay(d), times = prayerTimes(d), next = d === t0 && times ? PRAYERS.find(p => times[p.id] > now) : undefined, go = useNavigate(), s = useSettings(), { toast } = useUI()
  const { m, nav } = useMonth(), days = useColl('days'), n = (x: string) => Object.values(days.find(r => r.id === x)?.prayers ?? {}).filter(Boolean).length, week = Array.from({ length: 7 }, (_, i) => addDays(d, i - 6)), pages = PRAYERS.filter(p => day.quran?.[p.id]).length * s.spirit.qPages
  return <><div className="grid items-start gap-7 lg:grid-cols-[1.15fr_1fr]"><div>
      <section className="leaf pad"><div className="flex flex-wrap items-center justify-between gap-2"><h2>Five prayers</h2><PeriodNav label={d === t0 ? 'Today' : fmt(d, 'dow')} onPrev={() => setD(addDays(d, -1))} onNext={() => d < t0 && setD(addDays(d, 1))} /></div>
        <div className="tiles mt-4">{PRAYERS.map(p => <Tile key={p.id} arch n={p.id} label={p.name} aria={`${p.name} prayed`} sub={times ? hm(times[p.id]) : undefined} on={!!day.prayers?.[p.id]} onChange={v => { patchDay(d, { prayers: { ...day.prayers, [p.id]: v } }); if (v && n(d) === 4) { fall(); const w = praise('prayers'); if (w) toast(w) } }} />)}</div>
        {next && times && <p className="font-display mt-4 text-center text-[1.15rem] text-wine italic">{next.name} is next, at {hm(times[next.id])}</p>}
        <p className="muted small mt-3">{times ? 'Calculated times, which can differ from your mosque by a few minutes. You can adjust each one in Preferences.' : <>Times are not shown until you choose a place. <button className="link" onClick={() => go('/spiritual/preferences')}>Choose a place</button></>}</p></section>
      <section className="leaf pad mt-7"><div className="flex items-baseline justify-between gap-3"><h2>Qur’an</h2><span className="muted small">{pages} of {5 * s.spirit.qPages} pages</span></div><div className="mt-4"><QuranTiles d={d} /></div><Button className="mt-5" onClick={() => go('/spiritual/mushaf')}><Ico n="quran" size={20} />{s.spirit.qPage > 1 ? `Continue at page ${s.spirit.qPage}` : 'Open the Qur’an'}</Button></section></div>
    <div className="[&>:first-child]:mt-0"><Remembrance />
      <section className="leaf pad mt-7"><h2>Seven days</h2><div className="mt-4 grid grid-cols-7 gap-2 text-center">{week.map((x, i) => <button type="button" key={x} onClick={() => setD(x)} aria-label={`${fmt(x, 'full')}, ${n(x)} recorded`} className="grid justify-items-center gap-2 rounded-2xl py-1"><span className="relative block h-24 w-full max-w-7 overflow-hidden rounded-full" style={{ background: 'var(--beige)' }}><i className="bar-up absolute inset-x-0 bottom-0 rounded-full" style={{ height: `${n(x) * 20}%`, animationDelay: `${i * 50}ms`, background: 'linear-gradient(var(--rose), var(--wine))', transition: 'height .7s var(--ease-out)' }} /></span><span className={cx('text-xs', x === d ? 'font-semibold text-wine' : 'text-soft')}>{fmt(x, 'dow').slice(0, 2)}</span></button>)}</div></section>
      <div className="leaf mt-7 px-5 sm:px-7"><RestSwitch /></div></div></div>
    <Section title="The month"><div className="leaf pad"><div className="flex justify-center">{nav}</div><div className="mx-auto mt-4 max-w-2xl"><MonthGrid month={m} current={t0} onPick={x => { if (x <= t0) { setD(x); scrollTo({ top: 0, behavior: 'smooth' }) } }} className={x => (x === d ? '!bg-beige' : '')} label={x => `${fmt(x, 'full')}${n(x) ? `, ${n(x)} recorded` : ''}`} render={x => <span className="mt-auto flex flex-wrap gap-1">{Array.from({ length: n(x) }, (_, i) => <i key={i} className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--gold)' }} />)}</span>} /></div><p className="muted small mt-3">A dot for each prayer you recorded. Select a day to change it. Empty days are simply empty.</p></div></Section></>
}

/* ---------- adhkar ---------- */
type When = 'morning' | 'evening'
const textOf = (z: Dhikr, w: When) => (w === 'evening' && z.evening ? { ...z, ...z.evening } : z)
function Adhkar() {
  const s = useSettings(), now = useNow(), d = now.slice(0, 10), day = useDay(d), q = new URLSearchParams(location.hash.split('?')[1] ?? '').get('w') as When | null, { toast } = useUI(), [w, setW] = useState<When>(q === 'morning' || q === 'evening' ? q : +now.slice(11, 13) >= 3 && +now.slice(11, 13) < 14 ? 'morning' : 'evening'), [i, setI] = useState(0), [pick, setPick] = useState(false)
  const list = s.spirit[w].map(id => ADHKAR.find(a => a.id === id)!).filter(Boolean), z = list[Math.min(i, list.length - 1)], c = day.adhkar?.[w] ?? {}, doneN = list.filter(a => (c[a.id] ?? 0) >= a.count).length
  const set = (id: string, n: number) => patchDay(d, { adhkar: { ...day.adhkar, [w]: { ...c, [id]: n } } })
  if (!z) return null
  const x = textOf(z, w), n = c[z.id] ?? 0, full = n >= z.count
  const tap = (e: React.MouseEvent) => { if (full) return; if (n + 1 >= z.count) burst(e.currentTarget); if (s.spirit.vibrate) navigator.vibrate?.(n + 1 >= z.count ? [40, 60, 40] : 12); set(z.id, n + 1); if (n + 1 >= z.count && doneN === list.length - 1) { fall(); const p = praise('adhkar'); if (p) toast(p) } }
  return <><div className="flex flex-wrap items-center justify-between gap-4"><Chips label="Time of day" value={w} onChange={v => { if (v) { setW(v); setI(0) } }} options={[['morning', 'Morning adhkar'], ['evening', 'Evening adhkar']]} /><Button v="text" onClick={() => setPick(!pick)}>{pick ? 'Done choosing' : 'Choose the five'}</Button></div>
    {pick ? <Picker w={w} /> : <>
      <ol className="mt-6 flex justify-between gap-2" aria-label="The five adhkar">{list.map((a, j) => { const ok = (c[a.id] ?? 0) >= a.count; return <li key={a.id} className="flex flex-1 items-center gap-2 last:flex-none"><button aria-label={`${j + 1}. ${a.title}${ok ? ', complete' : ''}`} aria-current={a === z ? 'step' : undefined} onClick={() => setI(j)} className={cx('num grid h-12 w-12 flex-none place-items-center rounded-full border text-lg transition-all duration-300 active:scale-90', ok ? 'text-[#fbf3e6]' : a === z ? 'border-wine bg-[var(--blush)] text-wine' : 'border-line bg-leaf text-soft', a === z && 'scale-110 shadow-md')} style={ok ? { background: 'radial-gradient(circle at 35% 28%, #d98a92, #842036 45%, #4a0f1e)', borderColor: a === z ? 'var(--gold)' : '#4a0f1e' } : undefined}>{ok ? <Ico n="check" size={20} sw={1.8} /> : j + 1}</button>{j < list.length - 1 && <i className="h-px flex-1" style={{ background: 'var(--gold)', opacity: .55 }} />}</li> })}</ol>
      <article key={z.id} className="leaf pad mt-5"><header className="flex items-start justify-between gap-4"><h2 className="flex items-center gap-3"><Ico n={w === 'morning' ? 'sabah' : 'masaa'} size={30} sw={1.2} className="text-gold" />{z.title}</h2><Audio key={z.id} z={z} /></header>
        <p className="arabic mt-6 whitespace-pre-line" lang="ar" dir="rtl">{x.ar}</p>
        <p className="measure mt-7 whitespace-pre-line italic">{x.tl}</p><p className="measure mt-5 whitespace-pre-line">{x.en}</p>
        <p className="muted small mt-6">{z.ref}. <ExtLink href={z.url}>Read it on sunnah.com</ExtLink></p>
        <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-line pt-6"><IconBtn label="Previous dhikr" disabled={i === 0} onClick={() => setI(i - 1)}><ChevronLeft size={20} /></IconBtn>
          <button onClick={tap} disabled={full} aria-label={full ? 'Complete' : `Count one, ${n} of ${z.count}`} className="btn btn-primary min-h-16 flex-1 !text-lg disabled:!opacity-100">{full ? 'Complete' : z.count === 1 ? 'I have read it' : <><span className="num text-2xl">{n}</span> of {z.count}</>}</button>
          {n > 0 && <IconBtn label="Take one back" onClick={() => set(z.id, n - 1)}><Undo2 size={18} /></IconBtn>}<IconBtn label="Next dhikr" disabled={i >= list.length - 1} onClick={() => setI(i + 1)}><ChevronRight size={20} /></IconBtn></div></article>
      <p className="muted mt-4">{doneN === list.length ? `Your ${w} adhkar are complete.` : `${doneN} of ${list.length} complete today.`}</p></>}</>
}
function Picker({ w }: { w: When }) {
  const s = useSettings(), cur = s.spirit[w], pool = ADHKAR.filter(a => a.when === 'both' || a.when === w), rest = pool.filter(a => !cur.includes(a.id)), save = (x: string[]) => setSettings({ spirit: { [w]: x } })
  const move = (i: number, n: number) => { const o = [...cur], j = i + n; if (j < 0 || j >= o.length) return;[o[i], o[j]] = [o[j], o[i]]; save(o) }
  return <div className="mt-6 max-w-2xl"><p className="note">Five for each time of day. Swap any of them for another from this collection, or change the order.</p><ol className="rows mt-4 border-y border-line">{cur.map((id, i) => { const a = ADHKAR.find(z => z.id === id)!; return <li key={id} className="row !gap-1"><span className="flex-1"><Select aria-label={`Dhikr ${i + 1}`} value={id} onChange={v => save(cur.map((c, j) => (j === i ? v : c)))} options={[a, ...rest].map(z => [z.id, `${z.title}${z.count > 1 ? `, ${z.count} times` : ''}`] as [string, string])} /></span><IconBtn label={`Move ${a.title} up`} disabled={!i} onClick={() => move(i, -1)}><ArrowUp size={17} /></IconBtn><IconBtn label={`Move ${a.title} down`} disabled={i === cur.length - 1} onClick={() => move(i, 1)}><ArrowDown size={17} /></IconBtn></li> })}</ol></div>
}
/** Recitation is offered only for the Qur'anic adhkar, streamed when she asks for it. */
function Audio({ z }: { z: Dhikr }) {
  const ref = useRef<HTMLAudioElement | null>(null), k = useRef(0), [st, set] = useState<'idle' | 'loading' | 'on' | 'error'>('idle')
  useEffect(() => () => { ref.current?.pause() }, [])
  if (!z.audio) return null
  const play = () => {
    const a = (ref.current ??= new window.Audio()), list = z.audio!, fail = () => { if (ref.current) set('error') }
    a.onplaying = () => set('on'); a.onerror = fail
    a.onended = () => { k.current++; if (k.current < list.length) { a.src = ayahUrl(list[k.current]); void a.play().catch(fail) } else { k.current = 0; a.removeAttribute('src'); set('idle') } }
    set('loading'); if (!a.src) a.src = ayahUrl(list[k.current]); void a.play().catch(fail)
  }
  const stop = () => { ref.current?.pause(); set('idle') }
  return <div className="text-right"><Button v="quiet" sm onClick={st === 'on' || st === 'loading' ? stop : () => { if (st === 'error') ref.current?.removeAttribute('src'); play() }}>{st === 'on' || st === 'loading' ? <Pause size={15} /> : <Play size={15} />}{st === 'loading' ? 'Loading' : st === 'on' ? 'Pause' : 'Listen'}</Button>{st === 'error' && <p role="alert" className="muted small mt-2 max-w-48">The recitation could not be reached. Check your connection and try again.</p>}</div>
}

/* ---------- counters ---------- */
const PHRASES: Record<'misbaha' | 'istighfar', { t: string; ar: string; en: string; src?: string }[]> = {
  misbaha: [{ t: 'Subḥānallāh', ar: 'سُبْحَانَ اللَّهِ', en: 'Glory is to Allah' }, { t: 'Al-ḥamdu lillāh', ar: 'الْحَمْدُ لِلَّهِ', en: 'All praise is for Allah' }, { t: 'Allāhu akbar', ar: 'اللَّهُ أَكْبَرُ', en: 'Allah is the Greatest' }, { t: 'Lā ilāha illallāh', ar: 'لَا إِلَهَ إِلَّا اللَّهُ', en: 'There is none worthy of worship but Allah' }],
  istighfar: [{ t: 'Astaghfirullāha wa atūbu ilayh', ar: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', en: 'I seek the forgiveness of Allah and repent to Him', src: 'https://sunnah.com/hisn:96' }, { t: 'Astaghfirullāh', ar: 'أَسْتَغْفِرُ اللَّهَ', en: 'I seek the forgiveness of Allah' }],
}
function Counter({ kind }: { kind: 'misbaha' | 'istighfar' }) {
  const s = useSettings(), now = useNow(), r = useRec('counters', kind) ?? ({ id: kind, count: 0, target: kind === 'misbaha' ? 33 : 100, phrase: PHRASES[kind][0].t } as Rec), log = useSorted('dhikrlog', 'at', true).filter(x => x.kind === kind), { ask, toast } = useUI(), [open, setOpen] = useState(false)
  const up = (p: any) => put('counters', { ...r, ...get('counters', kind), ...p }), ph = PHRASES[kind].find(p => p.t === r.phrase), beads = 33, target = +r.target || 0, lit = target ? Math.min(beads, Math.round((r.count / target) * beads)) : r.count === 0 ? 0 : ((r.count - 1) % beads) + 1
  const tap = () => { const c = (get('counters', kind)?.count ?? 0) + 1; if (s.spirit.vibrate) navigator.vibrate?.(target && c === target ? [60, 80, 60] : 14); up({ count: c }) }
  const keep = () => { const e = put('dhikrlog', { kind, at: now, phrase: r.phrase, count: r.count, target }), was = r.count; up({ count: 0 }); toast('Kept in your history.', () => { del('dhikrlog', e.id); up({ count: was }) }) }
  const today = log.filter(x => x.at.slice(0, 10) === now.slice(0, 10)).reduce((t, x) => t + x.count, 0) + r.count
  return <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr]"><div>
      <section className="leaf pad">{ph && <p className="arabic !text-center !leading-relaxed" lang="ar">{ph.ar}</p>}
        <button onClick={e => { tap(); if (target && r.count + 1 === target) { burst(e.currentTarget); fall(12) } }} aria-label={`Count one. ${r.count}${target ? ` of ${target}` : ''}`} className="beads relative mx-auto mt-3 block w-full max-w-[22rem] touch-manipulation select-none rounded-[40px]"><Strand lit={lit} />
          <span className="absolute inset-x-0 top-0 bottom-[27.3%] grid place-content-center justify-items-center"><span className="num text-[clamp(4rem,18vw,5.6rem)] text-wine"><Roll v={r.count} /></span><span className="muted mt-2">{target ? (r.count >= target ? 'Target reached' : `of ${target}`) : 'Tap anywhere'}</span></span></button></section>
      <div className="mt-5 flex flex-wrap justify-center gap-3"><Button disabled={!r.count} onClick={keep}>Finish and keep</Button><Button v="quiet" disabled={!r.count} onClick={() => up({ count: r.count - 1 })}><Undo2 size={16} />Take one back</Button><Button v="quiet" disabled={!r.count} onClick={async () => { if (await ask({ title: 'Start again from zero?', body: `Your count of ${r.count} will not be kept in the history.`, yes: 'Reset' })) up({ count: 0 }) }}><RotateCcw size={16} />Reset</Button></div></div>
    <div><h2>{r.phrase}</h2>{ph && <p className="muted mt-2">{ph.en}.{ph.src && <> <ExtLink href={ph.src}>Source</ExtLink></>}</p>}
      <div className="mt-6"><Chips label="Words" value={r.phrase} onChange={v => v && up({ phrase: v })} options={[...PHRASES[kind].map(p => p.t), ...(ph ? [] : [r.phrase])]} /></div>
      <Field label="Or write your own" className="mt-4"><Input maxLength={80} placeholder="Then press Enter" onKeyDown={e => { const v = e.currentTarget.value.trim(); if (e.key === 'Enter' && v) { up({ phrase: v }); e.currentTarget.value = '' } }} /></Field>
      <div className="field mt-6"><span>Target</span><Chips label="Target" value={String(target)} onChange={v => up({ target: v === '' ? 0 : +v })} options={[['33', '33'], ['99', '99'], ['100', '100'], ...(target && ![33, 99, 100].includes(target) ? [[String(target), String(target)] as [string, string]] : []), ['0', 'None']]} /><Input type="number" min={1} max={100000} aria-label="Another target" placeholder="Another number" className="max-w-44" onBlur={e => { const v = Math.round(+e.target.value); if (v > 0) up({ target: Math.min(v, 100000) }); e.target.value = '' }} /></div>
      <div className="mt-4"><Switch label="Vibrate on each tap" hint="Works on most Android phones. iPhones do not let websites vibrate." checked={s.spirit.vibrate} onChange={v => setSettings({ spirit: { vibrate: v } })} /></div>
      <div className="mt-6"><Figures items={[[String(today), 'today'], [log.reduce((t, x) => t + x.count, r.count).toLocaleString('en-GB'), 'altogether']]} /></div>
      {log.length > 0 && <><h3 className="mt-8">History</h3><ul className="rows mt-2">{(open ? log : log.slice(0, 5)).map(x => <li key={x.id} className="row !py-2.5"><span className="num w-14 text-lg">{x.count}</span><span className="flex-1">{x.phrase}<span className="muted small block">{fmt(x.at, 'dow')} at {hm(x.at)}</span></span><Button v="text" sm aria-label={`Remove ${x.count} on ${fmt(x.at)}`} onClick={() => { del('dhikrlog', x.id); toast('Removed.', () => put('dhikrlog', x)) }}>Remove</Button></li>)}</ul>{log.length > 5 && <Button v="text" sm onClick={() => setOpen(!open)}>{open ? 'Show fewer' : `Show all ${log.length}`}</Button>}</>}</div></div>
}

/* ---------- Qur'an ---------- */
const QF: F[] = [{ k: 'date', label: 'Day', t: 'date', req: true }, { k: 'pages', label: 'Pages read', t: 'number', half: true, min: 0, step: 0.5 }, { k: 'page', label: 'Now at page', t: 'number', half: true, min: 1, max: 604, hint: 'In the 604-page Madinah mushaf.' }, { k: 'place', label: 'Surah or passage', ph: 'Al-Kahf, 1 to 10' }, { k: 'note', label: 'What stayed with you', t: 'area' }]
function Quran() {
  const now = useNow(), z = useSettings().spirit, go = useNavigate(), l = useSorted('quran', 'date', true), [f, set] = useState<any>(null), at = l.find(x => x.page)?.page ?? 0, { toast } = useUI(), mo = now.slice(0, 7)
  return <><div className="leaf pad"><div className="flex flex-wrap items-end justify-between gap-5"><div className="flex items-center gap-4"><Ico n="quran" size={54} sw={.8} className="text-gold" /><div><p className="num text-[clamp(2rem,1.5rem+2.5vw,3rem)]">{at ? `Page ${at}` : 'Not started'}</p><p className="muted mt-2">{at ? 'where you left off, of 604' : 'Begin on any page you like'}</p></div></div><div className="flex flex-wrap gap-3"><Button v="quiet" onClick={() => set({ date: now.slice(0, 10) })}><Plus size={16} />Record reading</Button><Button onClick={() => go('/spiritual/mushaf')}><Ico n="quran" size={20} />{z.qPage > 1 ? `Continue at page ${z.qPage}` : 'Open the Qur’an'}</Button></div></div>
    <div className="mt-5"><Meter value={at} max={604} label="Place in the Qur’an" /></div></div>
    <section className="leaf pad mt-7"><div className="flex flex-wrap items-center justify-between gap-3"><h2>With each prayer</h2><label className="muted small flex items-center gap-2">Pages each time <Select aria-label="Pages each time" className="!w-auto" value={String(z.qPages)} onChange={v => setSettings({ spirit: { qPages: +v } })} options={['1', '2', '3', '4', '5', '10', '20']} /></label></div><div className="mt-4"><QuranTiles d={now.slice(0, 10)} /></div></section>
    <Section title="Readings">{l.length ? <><p className="muted mb-3">{+l.filter(x => x.date.startsWith(mo)).reduce((t, x) => t + (+x.pages || 0), 0).toFixed(1)} pages this month.</p><ul className="rows border-y border-line">{l.map(x => <li key={x.id}><button className="row w-full text-left hover:text-wine" onClick={() => set(x)}><span className="w-24 flex-none">{fmt(x.date, 'short')}</span><span className="flex-1">{x.place || (x.page ? `To page ${x.page}` : 'Reading')}<span className="muted small block">{[x.pages && `${x.pages} ${x.pages === 1 ? 'page' : 'pages'}`, x.note].filter(Boolean).join('. ')}</span></span></button></li>)}</ul></> : <Empty title="Nothing recorded yet" pose="read">A single verse is worth writing down here.</Empty>}</Section>
    {f && <RecForm title={f.id ? 'Edit reading' : 'Record reading'} fields={QF} value={f} onClose={() => set(null)} onDelete={f.id ? () => del('quran', f.id) : undefined} check={v => (v.page && (+v.page < 1 || +v.page > 604) ? 'The page should be between 1 and 604.' : undefined)} onSave={v => { put('quran', v); toast('Saved.') }} />}</>
}

/* ---------- writing ---------- */
const KIND: [string, string][] = [['dua', 'Personal dua'], ['reflection', 'Reflection'], ['gratitude', 'Gratitude']]
function Writing() {
  const now = useNow(), l = useSorted('writings', 'date', true), days = useColl('days'), [k, setK] = useState(''), [f, set] = useState<any>(null), { toast } = useUI()
  const daily = days.filter(d => d.grateful?.trim()).map(d => ({ id: 'd' + d.id, date: d.id, kind: 'gratitude', text: d.grateful, daily: true })), list = [...l, ...daily].filter(x => !k || x.kind === k).sort((a: any, b: any) => b.date.localeCompare(a.date)) as Rec[]
  return <><div className="flex flex-wrap items-center justify-between gap-4"><Chips label="Show" value={k} onChange={setK} options={KIND} /><Button onClick={() => set({ date: now.slice(0, 10), kind: k || 'dua' })}><Plus size={16} />Write something</Button></div>
    {list.length ? <ul className="rows mt-7 border-y border-line">{list.map(x => <li key={x.id} className="grid gap-x-8 gap-y-1 border-t border-line py-6 first:border-0 sm:grid-cols-[9rem_1fr]"><p className="muted small pt-1">{fmt(x.date)}<br />{KIND.find(q => q[0] === x.kind)?.[1]}{x.answered && ', answered'}</p><div>{x.title && <h3>{x.title}</h3>}<p className={cx('measure whitespace-pre-line', x.title && 'mt-1')} dir="auto">{x.text}</p>{x.daily ? <p className="muted small mt-2">From your daily reflection</p> : <Button v="text" sm className="mt-1 !px-0" onClick={() => set(x)}>Edit</Button>}</div></li>)}</ul> : <div className="mt-7"><Empty title="This page is yours" pose="read">Write a dua in your own words, a thought, or something you are thankful for.</Empty></div>}
    {f && <RecForm title={f.id ? 'Edit' : 'Write something'} value={f} fields={[{ k: 'kind', label: 'Kind', t: 'chips', opts: KIND }, { k: 'date', label: 'Day', t: 'date', req: true }, { k: 'title', label: 'Title', ph: 'Optional' }, { k: 'text', label: 'Your words', t: 'area', req: true }, { k: 'answered', label: 'This dua was answered', t: 'check', show: v => v.kind === 'dua' }]} onClose={() => set(null)} onDelete={f.id ? () => del('writings', f.id) : undefined} onSave={v => { put('writings', { ...v, kind: v.kind || 'reflection' }); toast('Kept.') }} />}</>
}

/* ---------- preferences ---------- */
const CITIES: Record<string, [string, string]> = { Tunis: ['36.8065', '10.1815'], Sfax: ['34.7406', '10.7603'], Sousse: ['35.8256', '10.6370'], Kairouan: ['35.6781', '10.0963'], Bizerte: ['37.2744', '9.8739'], Paris: ['48.8566', '2.3522'], Makkah: ['21.4225', '39.8262'], Madinah: ['24.4672', '39.6111'], Istanbul: ['41.0082', '28.9784'], London: ['51.5074', '-0.1278'] }
function Preferences() {
  const s = useSettings(), z = s.spirit, up = (p: any) => setSettings({ spirit: p }), [busy, setBusy] = useState(false), { toast } = useUI(), t = prayerTimes(useNow().slice(0, 10)), city = Object.keys(CITIES).find(c => CITIES[c][0] === z.lat && CITIES[c][1] === z.lng) ?? (z.lat ? 'own' : '')
  const locate = () => { if (!navigator.geolocation) return toast('This browser cannot share a location. Choose a city instead.'); setBusy(true); navigator.geolocation.getCurrentPosition(p => { up({ lat: p.coords.latitude.toFixed(3), lng: p.coords.longitude.toFixed(3) }); setBusy(false); toast('Prayer times are set for where you are.') }, () => { setBusy(false); toast('Your location was not shared. You can choose a city instead.') }, { timeout: 15000 }) }
  return <div className="max-w-3xl"><div className="rows border-y border-line"><Switch label="Prayer tracker" hint="Turn this off to leave prayer out of the journal entirely." checked={z.prayers} onChange={v => up({ prayers: v })} />{z.prayers && <RestSwitch />}{z.prayers && !z.pause && <Switch label="Prayer reminders" hint="A message at each prayer time while the journal is open on your device. A website cannot reach you when it is closed, so keep a phone alarm for anything important." checked={z.remind} onChange={v => { up({ remind: v }); if (v && !z.lat) toast('Choose a place below so the times can be calculated.') }} />}</div>
    {z.prayers && !z.pause && <Section title="Prayer times"><div className="grid gap-4 sm:grid-cols-2"><Field label="City"><Select value={city} onChange={c => { const x = CITIES[c]; if (x) up({ lat: x[0], lng: x[1] }); else if (!c) up({ lat: '', lng: '' }) }} options={[['', 'Not set'], ...Object.keys(CITIES), ...(city === 'own' ? [['own', 'My own location'] as [string, string]] : [])]} /></Field><div className="field"><span>Or</span><Button v="quiet" disabled={busy} onClick={locate}>{busy ? 'Finding you' : 'Use my location'}</Button></div>
        <Field label="Latitude"><AutoText value={z.lat} onSave={v => up({ lat: v.trim() })} /></Field><Field label="Longitude"><AutoText value={z.lng} onSave={v => up({ lng: v.trim() })} /></Field>
        <Field label="Calculation method"><Select value={z.method} onChange={v => up({ method: v })} options={METHODS} /></Field><Field label="Asr"><Select value={z.madhab} onChange={v => up({ madhab: v })} options={[['shafi', 'Standard (Maliki, Shafi‘i, Hanbali)'], ['hanafi', 'Hanafi']]} /></Field></div>
      <h3 className="mt-8">Fine adjustment</h3><p className="note mt-1">Add or take away minutes so the times match your local mosque.</p><div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">{PRAYERS.map(p => <Field key={p.id} label={`${p.name}${t ? `, ${hm(t[p.id])}` : ''}`}><Input type="number" min={-60} max={60} value={z.adjust[p.id] ?? 0} onText={v => up({ adjust: { [p.id]: Math.max(-60, Math.min(60, Math.round(+v) || 0)) } })} /></Field>)}</div><p className="muted small mt-4">Your location stays on this device.</p></Section>}
  </div>
}
