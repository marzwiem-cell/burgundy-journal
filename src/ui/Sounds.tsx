import { useState } from 'react'
import { KINDS, setMins, setVol, startSound, stopSound, usePlaying } from '../lib/sound'
import { useSettings } from '../lib/store'
import type { IconName } from '../data/icons'
import { Ico } from './art'
import { Button, Chips, Field, Sheet } from './kit'

const ICON: Record<string, IconName> = { auto: 'sabah', garden: 'leaf', night: 'isha', sea: 'wave', rain: 'rain', fire: 'flame', noise: 'noise' }
export const Eq = () => <i className="eq" aria-hidden><b /><b /><b /></i>
/** Rain, sea, a garden: soft sounds that play while she reads, rests or sleeps in the daytime. */
export function SoundSheet({ onClose }: { onClose: () => void }) {
  const s = useSettings().sound, p = usePlaying()
  return <Sheet title="Nature sounds" onClose={onClose}><p className="note" aria-live="polite">{p ? `${KINDS[p.kind][0]} is playing${p.left ? `, ${p.left} min left` : ''}.` : 'Choose one to begin.'}</p>
    <div role="group" aria-label="Sound" className="mt-4 grid gap-2">{Object.entries(KINDS).map(([k, [n, t]]) => { const on = !!p && s.kind === k; return <button key={k} type="button" aria-pressed={on} onClick={() => (on ? stopSound() : startSound(k))} className={`tile wide ${on ? 'on' : ''}`}><Ico n={ICON[k]} size={26} sw={1.2} /><span>{n}<small>{t}</small></span>{on ? <Eq /> : <span />}</button> })}</div>
    <Field label="Volume" className="mt-5"><input type="range" min={0} max={100} value={Math.round(s.vol * 100)} onChange={e => setVol(+e.target.value / 100)} className="w-full" /></Field>
    <div className="field mt-5"><span>Stop by itself</span><Chips label="Stop by itself" value={String(s.mins)} onChange={v => v && setMins(+v)} options={[['0', 'Never'], ['15', '15 min'], ['30', '30 min'], ['60', '1 hour'], ['120', '2 hours']]} /></div>
    {p && <Button v="quiet" className="mt-5" onClick={() => stopSound()}>Stop the sound</Button>}<p className="muted small mt-5">Made on your device, so it works without a connection. It never starts by itself, and it falls silent when you open the Qur’an, the adhkar or the misbaha.</p></Sheet>
}
export function SoundChip() {
  const [open, set] = useState(false), p = usePlaying()
  return <><button type="button" className="chip inline-flex items-center gap-2" onClick={() => set(true)}>{p ? <Eq /> : <Ico n="wave" size={18} />}{p ? KINDS[p.kind][0] : 'Nature sounds'}</button>{open && <SoundSheet onClose={() => set(false)} />}</>
}
/** A small round button that stays near while something plays. */
export function SoundFloat() {
  const [open, set] = useState(false), p = usePlaying()
  return <>{p && <button type="button" aria-label={`Nature sounds, ${KINDS[p.kind][0]} is playing`} onClick={() => set(true)} className="fixed right-4 bottom-[calc(6.6rem+env(safe-area-inset-bottom))] z-30 grid h-12 w-12 place-items-center rounded-full border border-line bg-leaf text-wine shadow-lg lg:right-7 lg:bottom-7"><Eq /></button>}{open && <SoundSheet onClose={() => set(false)} />}</>
}
