import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, Play } from 'lucide-react'
import { EX, EXERCISES, YT } from '../data/exercises'
import { dose } from '../data/programme'
import { DemoMotion, DemoStill } from '../ui/Body'
import { Button, Empty, ExtLink, Sheet } from '../ui/kit'

export function VideoLink({ id }: { id: string }) {
  const v = EX[id].video, [on, set] = useState(false), yt = YT(v?.url)
  if (!v) return <p className="muted">There is no video for this one. The animation and the steps show the whole movement.</p>
  if (v.guide) return <p><ExtLink href={v.url}>Read the illustrated guide <ExternalLink size={14} className="inline" /></ExtLink><span className="muted small block">{v.by}</span></p>
  return <div>{yt && on && <div className="mb-3 aspect-video"><iframe className="h-full w-full rounded-2xl" src={`https://www.youtube-nocookie.com/embed/${yt}?rel=0`} title={`${EX[id].name} video`} allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" /></div>}
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">{yt && !on && <Button v="quiet" onClick={() => set(true)}><Play size={15} />Show the video here</Button>}<ExtLink href={v.url}>{yt ? 'Open on YouTube' : 'Watch the video'} <ExternalLink size={14} className="inline" /></ExtLink></div><p className="muted small mt-2">By {v.by}{v.note ? `. ${v.note}.` : '.'}{yt ? ' Videos never play on their own. Showing one loads it from YouTube.' : ' Opens in a new tab.'}</p></div>
}
export function ExerciseBody({ id }: { id: string }) {
  const e = EX[id]
  return <>
    <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_1fr]"><div><DemoMotion demo={e.demo} name={e.name} className="rounded-2xl border border-line bg-leaf p-3 sm:p-6" />
      <div className="mt-3 grid grid-cols-2 gap-3">{([0, 1] as const).map(i => <figure key={i} className="rounded-2xl border border-line bg-leaf p-2"><DemoStill demo={e.demo} i={i} className="w-full" label={`${e.name}: ${e.demo.labels?.[i] ?? ''}`} /><figcaption className="small pb-1 text-center">{i + 1}. {e.demo.labels?.[i] ?? (i ? 'Finish' : 'Start')}</figcaption></figure>)}</div><p className="muted small mt-2">Gold lines mark the muscles doing most of the work.</p></div>
      <div><dl className="grid gap-5"><div><dt className="muted small">Recommended for a beginner</dt><dd className="font-display mt-1 text-2xl">{dose({ ex: id, ...e.dose })}</dd>{e.dose.sets > 1 && <dd className="muted small">Rest about {e.dose.rest} seconds between sets</dd>}</div><div><dt className="muted small">Muscles involved</dt><dd>{e.muscles.join(', ')}</dd></div>{e.equip && <div><dt className="muted small">You will need</dt><dd>{e.equip}</dd></div>}</dl>
        <h2 className="mt-8">Starting position</h2><p className="mt-2">{e.start}</p><h2 className="mt-8">Step by step</h2><ol className="mt-2 list-decimal space-y-2 pl-5 marker:text-gold">{e.steps.map(s => <li key={s} className="pl-1">{s}</li>)}</ol><h2 className="mt-8">Breathing</h2><p className="mt-2">{e.breath}</p></div></div>
    <div className="mt-12 grid gap-x-12 gap-y-9 border-t border-line pt-9 md:grid-cols-2"><div><h2>Common mistakes</h2><ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-gold">{e.mistakes.map(m => <li key={m}>{m}</li>)}</ul></div><div><h2>Keeping it safe</h2><p className="mt-2">{e.safety}</p><p className="muted small mt-2">Stop if you feel pain, dizziness, chest discomfort or unusual breathlessness. If it does not ease quickly, seek medical help.</p></div><div><h2>Easier</h2><p className="mt-2">{e.easier}</p></div><div><h2>When you are ready for more</h2><p className="mt-2">{e.harder}</p></div></div></>
}
export function ExerciseSheet({ id, onClose }: { id: string; onClose: () => void }) { return <Sheet wide title={EX[id].name} onClose={onClose}><ExerciseBody id={id} /><div className="mt-8"><VideoLink id={id} /></div></Sheet> }
export default function Exercise() {
  const { id = '' } = useParams(), e = EX[id], nav = useNavigate()
  if (!e) return <Empty title="This exercise is not in the library" action={<Link className="btn btn-primary" to="/wellness/workout/library">Open the library</Link>} />
  const i = EXERCISES.indexOf(e), next = EXERCISES[(i + 1) % EXERCISES.length]
  return <><button className="mb-5 inline-flex items-center gap-2 text-soft hover:text-wine" onClick={() => (history.length > 1 ? nav(-1) : nav('/wellness/workout/library'))}><ArrowLeft size={17} />Back</button><header className="mb-8"><h1>{e.name}</h1><p className="muted mt-2">{e.group}{e.gentle && ', suitable for recovery days'}</p></header><ExerciseBody id={id} /><section className="mt-12 border-t border-line pt-9"><h2 className="mb-3">{e.video?.guide ? 'See it elsewhere' : 'Video demonstration'}</h2><VideoLink key={id} id={id} /></section><p className="mt-12 border-t border-line pt-5"><span className="muted">Next in the library: </span><Link className="link" to={`/wellness/exercise/${next.id}`}>{next.name}</Link></p></>
}
