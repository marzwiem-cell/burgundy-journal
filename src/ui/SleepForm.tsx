import { put, del, setSettings, getSettings } from '../lib/store'
import { addMin, diffMin, dur, nowW } from '../lib/time'
import type { Sleep } from '../lib/day'
import { RecForm, useUI } from './kit'

export function SleepForm({ value, onClose, waking }: { value?: Partial<Sleep>; onClose: () => void; waking?: boolean }) {
  const { toast } = useUI(), now = nowW(), s = getSettings()
  const from = s.pendingSleep || addMin(now, -s.sleepHours * 60)
  const v = value ?? { start: from, end: now, kind: 'main' }
  const f = { ...v, sd: v.start!.slice(0, 10), st: v.start!.slice(11), ed: v.end!.slice(0, 10), et: v.end!.slice(11) }
  return (
    <RecForm title={value?.id ? 'Edit sleep' : waking ? 'Good waking' : 'Record sleep'} value={f} saveLabel={waking ? 'Begin my day' : 'Save'} onClose={onClose}
      onDelete={value?.id ? () => del('sleeps', value.id!) : undefined}
      check={x => { if (!x.sd || !x.st || !x.ed || !x.et) return 'Please add both times.'; const m = diffMin(`${x.sd}T${x.st}`, `${x.ed}T${x.et}`); return m <= 0 ? 'The waking time needs to be after the sleeping time.' : m > 24 * 60 ? 'That is longer than a day. Please check the dates.' : undefined }}
      onSave={({ sd, st, ed, et, ...o }) => { const r = { ...o, start: `${sd}T${st}`, end: `${ed}T${et}` }; put('sleeps', r); if (waking) setSettings({ pendingSleep: '' }); toast(`${dur(diffMin(r.start, r.end))} of sleep recorded.`) }}
      fields={[
        { k: 'sd', label: 'Fell asleep on', t: 'date', half: true, req: true }, { k: 'st', label: 'At', t: 'time', half: true, req: true },
        { k: 'ed', label: 'Woke on', t: 'date', half: true, req: true }, { k: 'et', label: 'At', t: 'time', half: true, req: true },
        { k: 'kind', label: 'This was', t: 'chips', opts: [['main', 'My main sleep'], ['nap', 'A nap']], hint: 'Your main sleep decides when your new day begins. Naps do not.' },
        { k: 'quality', label: 'How restful was it?', t: 'stars' }, { k: 'note', label: 'Note', ph: 'Optional' },
      ]} />
  )
}
