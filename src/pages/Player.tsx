import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Info, Pause, Play, SkipForward, Volume2, VolumeX, X } from 'lucide-react'
import { EX } from '../data/exercises'
import { allSteps, atLevel, dose, minutes, sessionById, shortOf, type PlanRec, type WorkoutLog } from '../data/programme'
import { effort, useToday } from '../lib/day'
import { get, patch, put, useColl, useSettings } from '../lib/store'
import { nowW } from '../lib/time'
import { DemoMotion } from '../ui/Body'
import { Button, Chips, Empty, Field, IconBtn, Meter, useUI } from '../ui/kit'
import { Peke } from '../ui/Peke'
import { ExerciseSheet } from './Exercise'
import { SAFETY } from './Workout'

interface Beat { i: number; set: number; of: number; hold?: number; reps?: number; side?: 1 | 2; both?: boolean; rest: number; part: string; ex: string }
/** Counts down by the clock, so it stays right when the screen sleeps. */
function useCountdown(secs: number | undefined, key: string, running: boolean, onEnd: () => void) {
  const [left, set] = useState(secs ?? 0), left0 = useRef(secs ?? 0), end = useRef(onEnd)
  end.current = onEnd
  useEffect(() => { left0.current = secs ?? 0; set(secs ?? 0) }, [key]) // eslint-disable-line
  useEffect(() => {
    if (!running || !secs) return
    const until = performance.now() + left0.current * 1000
    const t = setInterval(() => { const l = Math.max(0, (until - performance.now()) / 1000); left0.current = l; set(l); if (l <= 0) { clearInterval(t); end.current() } }, 200)
    return () => clearInterval(t)
  }, [running, key]) // eslint-disable-line
  return { left: Math.ceil(left), add: (n: number) => { left0.current += n; set(left0.current) } }
}
let ac: AudioContext | undefined
const chime = (f = 660) => { try { ac ??= new AudioContext(); void ac.resume(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.12, ac.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.7); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.75) } catch { /* sound is optional */ } }
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export default function Player() {
  const { id = '' } = useParams(), [sp] = useSearchParams(), planId = sp.get('plan') ?? undefined, nav = useNavigate(), st = useSettings(), { day } = useToday(), { ask, toast } = useUI()
  useColl('sessions')
  const raw = sessionById(id), ses = useMemo(() => raw && atLevel(raw, st.fit.level), [raw, st.fit.level])
  const beats = useMemo<Beat[]>(() => ses ? allSteps(ses).flatMap((s, i) => EX[s.ex] ? Array.from({ length: s.sets }, (_, n) => { const b = { i, set: n + 1, of: s.sets, hold: s.hold, reps: s.reps, rest: s.rest, part: s.part, ex: s.ex }; return s.side && s.hold ? [{ ...b, side: 1 as const, rest: 5 }, { ...b, side: 2 as const }] : [{ ...b, both: s.side }] }).flat() : []) : [], [ses])
  const [phase, setPhase] = useState<'ready' | 'work' | 'rest' | 'done'>('ready'), [n, setN] = useState(0), [paused, setPaused] = useState(false), [sound, setSound] = useState(false), [info, setInfo] = useState(false)
  const done = useRef<Record<string, { ex: string; sets: number; reps?: number; hold?: number }>>({}), began = useRef(0), idle = useRef(0), pausedAt = useRef(0), [mins, setMins] = useState(0)
  const b = beats[n], nxt = beats[n + 1]
  useEffect(() => { if (phase !== 'work' && phase !== 'rest') return; let l: any; navigator.wakeLock?.request('screen').then(x => (l = x)).catch(() => {}); return () => { void l?.release?.() } }, [phase])
  const finish = useCallback(() => { setMins(Math.max(1, Math.round((performance.now() - began.current - idle.current) / 60000))); setPhase('done') }, [])
  const advance = useCallback(() => { setN(k => k + 1); setPhase('work') }, [])
  const complete = useCallback((skip?: boolean) => {
    if (!b) return
    if (!skip) { const k = b.ex, o = done.current[k] ?? { ex: k, sets: 0, reps: b.reps, hold: b.hold }; if (b.side !== 1) o.sets++; done.current[k] = o }
    if (sound && !skip) chime(520)
    if (!nxt) return finish()
    if (skip || nxt.part !== b.part || b.rest <= 0) return advance()
    setPhase('rest')
  }, [b, nxt, sound, finish, advance])
  const skipEx = () => { const k = beats.findIndex((x, j) => j > n && x.i !== b.i); if (k < 0) finish(); else { setN(k); setPhase('work') } }
  const toggle = () => { if (paused) idle.current += performance.now() - pausedAt.current; else pausedAt.current = performance.now(); setPaused(!paused) }
  const [hot, setHot] = useState(false) // timed exercises start when she is in position
  useEffect(() => setHot(false), [n])
  const work = useCountdown(b?.hold, `w${n}`, phase === 'work' && hot && !paused, () => complete())
  const restSecs = b ? (nxt && nxt.i !== b.i ? Math.max(15, Math.min(b.rest, 30)) : b.rest) : 0
  const rest = useCountdown(restSecs, `r${n}`, phase === 'rest' && !paused, () => { if (sound) chime(); advance() })
  const leave = async () => { if (phase === 'ready' || phase === 'done' || await ask({ title: 'Leave this session?', body: 'What you have done so far will not be recorded. You can also finish early and keep it.', yes: 'Leave' })) nav('/wellness/workout') }

  if (!ses || !beats.length) return <main className="mx-auto max-w-3xl p-8"><Empty title="This session is no longer here" action={<Link className="btn btn-primary" to="/wellness/workout">Back to the studio</Link>} /></main>
  const e = effort(day), rough = !e.ok && ses.kind !== 'gentle', short = ses.kind === 'full' ? shortOf(ses.id) : undefined
  const bar = <div className="flex items-center justify-between gap-3"><IconBtn label="Leave session" onClick={leave}>{phase === 'ready' ? <ArrowLeft size={20} /> : <X size={20} />}</IconBtn><span className="muted small truncate">{ses.title}</span><IconBtn label={sound ? 'Turn sound off' : 'Turn sound on'} onClick={() => { setSound(!sound); if (!sound) chime() }}>{sound ? <Volume2 size={19} /> : <VolumeX size={19} />}</IconBtn></div>
  const shell = (c: React.ReactNode) => <main className="mx-auto flex min-h-dvh max-w-4xl flex-col px-5 pt-4 pb-8 sm:px-8">{bar}{c}</main>

  if (phase === 'ready') return shell(<div className="mx-auto w-full max-w-2xl flex-1 pt-6"><h1>{ses.title}</h1><p className="muted mt-3">About {minutes(ses)} minutes. {ses.about}</p>
    {rough && <div className="leaf pad mt-7 flex flex-wrap items-center gap-5"><Peke pose="sleep" className="h-14 w-auto" /><div className="min-w-56 flex-1"><p>{e.why}</p><p className="muted small mt-1">You know your body best. This is only a suggestion.</p></div><Link className="btn btn-primary" to={`/workout/play/R${planId ? `?plan=${planId}` : ''}`} replace>Soft recovery instead</Link></div>}
    {st.fit.avoid && <p className="mt-6 border-y border-line py-3"><span className="muted">Your note: </span>{st.fit.avoid}</p>}
    <ul className="mt-6 rows border-y border-line">{allSteps(ses).map((s, i, a) => <li key={i} className="row !py-2.5"><span className="flex-1">{EX[s.ex]?.name}{(i === 0 || a[i - 1].part !== s.part) && <span className="muted small">, {s.part.toLowerCase()} begins</span>}</span><span className="muted small">{dose(s)}</span></li>)}</ul>
    <p className="note mt-5">{SAFETY}</p>
    <div className="mt-6 flex flex-wrap gap-3"><Button v={rough ? 'quiet' : 'primary'} onClick={() => { began.current = performance.now(); idle.current = 0; done.current = {}; setN(0); setPhase('work') }}>{rough ? 'Continue anyway, gently' : 'Begin'}</Button>{short && <Link replace className="btn btn-quiet" to={`/workout/play/${short.id}${planId ? `?plan=${planId}` : ''}`}>Shorter version, {minutes(short)} min</Link>}</div></div>)

  if (phase === 'done') return shell(<Finish mins={mins} setMins={setMins} done={Object.values(done.current).filter(x => x.sets)} onSave={f => {
    const list = Object.values(done.current).filter(x => x.sets)
    put<WorkoutLog>('workouts', { date: day, at: nowW(), session: ses.id, title: ses.title, minutes: mins, level: st.fit.level, kind: ses.kind, sets: list.reduce((t, x) => t + x.sets, 0), done: list, ...f })
    const pl = planId ? get<PlanRec>('plans', planId) : undefined
    if (pl) patch('plans', pl.id, { status: 'done', session: ses.id, title: ses.title, date: day })
    toast('Session recorded.'); nav('/wellness/workout/progress')
  }} />)

  const x = EX[b.ex], big = 'num text-[clamp(3.6rem,3rem+4vw,6rem)]'
  return shell(<><div className="mt-2"><Meter value={n + (phase === 'rest' ? 1 : 0)} max={beats.length} label="Session progress" /></div>
    {phase === 'rest' && nxt ? <div className="flex flex-1 flex-col items-center justify-center gap-5 py-8 text-center"><h1>{b.side === 1 ? 'Change sides' : 'Rest'}</h1><p className={big} aria-live="off">{clock(rest.left)}</p><p className="muted">Next: {EX[nxt.ex].name}{nxt.of > 1 ? `, set ${nxt.set} of ${nxt.of}` : ''}</p>{nxt.ex !== b.ex && <DemoMotion demo={EX[nxt.ex].demo} name={EX[nxt.ex].name} className="w-full max-w-xs" />}<div className="flex flex-wrap justify-center gap-3"><Button v="quiet" onClick={() => rest.add(15)}>15 seconds more</Button><Button v="quiet" onClick={toggle}>{paused ? <><Play size={15} />Resume</> : <><Pause size={15} />Pause</>}</Button><Button onClick={advance}>I’m ready</Button></div></div>
      : <div className="grid flex-1 items-center gap-6 py-5 md:grid-cols-[1.2fr_1fr] md:gap-10"><DemoMotion key={b.ex} demo={x.demo} name={x.name} className="rounded-2xl border border-line bg-leaf p-2 sm:p-5" />
        <div className="text-center md:text-left"><p className="muted">{b.part}{b.of > 1 ? `, set ${b.set} of ${b.of}` : ''}{b.side ? `, ${b.side === 1 ? 'first side' : 'second side'}` : ''}</p><h1 className="mt-1 !text-[clamp(1.9rem,1.5rem+1.6vw,2.8rem)]">{x.name}</h1>
          <p className={`${big} mt-5`}>{b.hold ? clock(work.left) : b.reps}</p>{!b.hold && <p className="muted mt-1">repetitions{b.both ? ' on each side' : ''}</p>}
          <p className="mx-auto mt-4 max-w-[38ch] md:mx-0">{paused ? 'Paused. Take the time you need.' : x.breath}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">{b.hold ? (hot ? <Button onClick={toggle}>{paused ? <><Play size={16} />Resume</> : <><Pause size={16} />Pause</>}</Button> : <Button onClick={() => { setHot(true); if (sound) chime() }}><Play size={16} />Start the timer</Button>) : paused ? <Button onClick={toggle}><Play size={16} />Resume</Button> : <><Button onClick={() => complete()}>Set done</Button><IconBtn label="Pause" onClick={toggle}><Pause size={19} /></IconBtn></>}{b.hold && hot && <Button v="quiet" onClick={() => complete()}>Done early</Button>}<Button v="quiet" onClick={() => setInfo(true)}><Info size={16} />How to</Button></div>
          <div className="mt-3 flex flex-wrap justify-center gap-2 md:justify-start"><Button v="text" sm onClick={skipEx}><SkipForward size={15} />Skip this exercise</Button><Button v="text" sm onClick={finish}>Finish here</Button></div>
          {nxt && <p className="muted small mt-4">Next: {nxt.ex === b.ex ? (nxt.side === 2 ? 'the other side' : `set ${nxt.set}`) : EX[nxt.ex].name}</p>}</div></div>}
    {info && <ExerciseSheet id={b.ex} onClose={() => setInfo(false)} />}</>)
}
function Finish({ mins, setMins, done, onSave }: { mins: number; setMins: (n: number) => void; done: { ex: string; sets: number }[]; onSave: (f: any) => void }) {
  const [feel, setFeel] = useState(''), [body, setBody] = useState(''), [note, setNote] = useState(''), nav = useNavigate()
  if (!done.length) return <div className="grid flex-1 place-items-center text-center"><div><Peke pose="sit" className="mx-auto h-28 w-auto" /><h1 className="mt-5">Another time, then</h1><p className="muted mt-3">Nothing was recorded. Listening to yourself is part of it.</p><Button className="mt-6" onClick={() => nav('/wellness/workout')}>Back to the studio</Button></div></div>
  return <div className="mx-auto w-full max-w-xl flex-1 pt-8"><Peke pose="sit" className="h-24 w-auto" /><h1 className="mt-4">Lovely work</h1><p className="muted mt-3">{done.length} {done.length === 1 ? 'exercise' : 'exercises'}, {done.reduce((t, x) => t + x.sets, 0)} sets. Have some water and take your time getting up.</p>
    <div className="mt-8 grid gap-6"><div className="field"><span>How did it feel?</span><Chips label="How did it feel" value={feel} onChange={setFeel} options={['Easy', 'Just right', 'Challenging', 'Too much']} />{feel === 'Too much' && <small className="muted">Thank you for noticing. Next time, choose the short version or fewer sets. Nothing is lost.</small>}</div><div className="field"><span>And your body?</span><Chips label="Body" value={body} onChange={setBody} options={['Comfortable', 'A little stiff', 'Something hurt']} />{body === 'Something hurt' && <small className="muted">Please leave that movement out for now. If the pain is sharp, does not settle or comes back, have it checked.</small>}</div>
      <Field label="Minutes"><input type="number" min={1} max={300} className="input !w-32" value={mins} onChange={e => setMins(Math.max(1, Math.min(300, +e.target.value || 1)))} /></Field><Field label="A note for next time"><textarea className="input" value={note} onChange={e => setNote(e.target.value)} /></Field></div><Button className="mt-7" onClick={() => onSave({ feel, body, note })}>Save this session</Button></div>
}
