import { del, put, useSettings } from '../lib/store'
import { RecForm, useUI, type F } from './kit'

export const KINDS: [string, string][] = [['appointment', 'Appointment'], ['birthday', 'Birthday'], ['anniversary', 'Anniversary'], ['family', 'Family occasion'], ['milestone', 'Personal milestone'], ['holiday', 'Holiday'], ['special', 'Special event'], ['reminder', 'Reminder']]
const AREA: [string, string][] = [['personal', 'Personal'], ['work', 'Work'], ['pet', 'Pet']]
export function EventForm({ value, onClose, area }: { value: any; onClose: () => void; area?: string }) {
  const { toast } = useUI(), s = useSettings()
  const areas = AREA.filter(a => a[0] === 'personal' || a[0] === value.area || (a[0] === 'work' ? s.modules.work : s.modules.pet))
  const f: F[] = [
    { k: 'title', label: 'What is it?', req: true, ph: 'Dinner with Mum' }, { k: 'kind', label: 'Kind', t: 'select', opts: KINDS, half: true }, { k: 'repeat', label: 'Repeats', t: 'select', half: true, opts: [['none', 'Does not repeat'], ['weekly', 'Every week'], ['monthly', 'Every month'], ['yearly', 'Every year']] },
    { k: 'date', label: 'Date', t: 'date', req: true }, { k: 'time', label: 'From', t: 'time', half: true }, { k: 'end', label: 'Until', t: 'time', half: true }, { k: 'place', label: 'Where' },
    { k: 'remindDays', label: 'Advance reminder', t: 'select', half: true, opts: [['', 'None'], ['0', 'On the day'], ['1', '1 day before'], ['3', '3 days before'], ['7', '1 week before'], ['14', '2 weeks before'], ['30', '1 month before']] },
    { k: 'remindMin', label: 'And before it starts', t: 'select', half: true, show: v => !!v.time, opts: [['', 'No'], ['15', '15 minutes'], ['30', '30 minutes'], ['60', '1 hour'], ['120', '2 hours']] },
    ...(areas.length > 1 && !area ? [{ k: 'area', label: 'Belongs to', t: 'chips' as const, opts: areas }] : []), { k: 'note', label: 'Notes', t: 'area' },
  ]
  const str = (x: any) => (x === undefined || x === null ? '' : String(x))
  return <RecForm title={value.id ? 'Edit date' : 'Add a date'} fields={f} value={{ kind: 'appointment', repeat: 'none', area: area ?? 'personal', ...value, remindDays: str(value.remindDays), remindMin: str(value.remindMin) }} onClose={onClose} onDelete={value.id ? () => del('events', value.id) : undefined}
    onSave={v => { put('events', { ...v, area: v.area || 'personal', repeat: (v.kind === 'birthday' || v.kind === 'anniversary') && v.repeat === 'none' && !value.id ? 'yearly' : v.repeat, remindDays: v.remindDays === '' ? undefined : +v.remindDays, remindMin: v.remindMin === '' ? undefined : +v.remindMin }); toast('Saved.') }} />
}
