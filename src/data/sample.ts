import { all, del, put, setSettings, get } from '../lib/store'
import { dayOf } from '../lib/day'
import { addDays, nowW } from '../lib/time'

/** Example entries for looking around. Each carries `sample`, so all of them can be removed at once. */
export function addSample() {
  const now = nowW(), t = now.slice(0, 10), p = <T extends object>(c: string, r: T) => put(c, { ...r, sample: true } as any)
  p('shifts', { date: addDays(t, 2), start: '19:00', end: '07:00', kind: 'night' }); p('shifts', { date: addDays(t, 3), start: '19:00', end: '07:00', kind: 'night' }); p('shifts', { date: addDays(t, 6), start: '19:00', end: '07:00', kind: 'night' })
  if (now.slice(11) > '10:00') p('sleeps', { kind: 'main', start: `${t}T02:00`, end: `${t}T09:40`, quality: 4 })
  const day = dayOf(now)
  p('days', { ...get('days', day), id: day, priorities: [{ text: 'Call Mum back', note: 'She asked about Sunday' }, { text: 'Wash and iron the uniform', done: true }, { text: 'Twenty pages, somewhere sunny' }], feeling: 'Rested, for once' })
  p('water', { at: now, ml: 330 }); p('water', { at: now, ml: 200 })
  p('walks', { date: day, min: 15, note: 'To the bakery and back' }); p('walks', { date: addDays(day, -2), min: 25 }); p('walks', { date: addDays(day, -3), min: 10 })
  p('events', { title: 'Sarra’s birthday', kind: 'birthday', date: addDays(day, 4), repeat: 'yearly', area: 'personal', remindDays: 3 }); p('events', { title: 'Dentist', kind: 'appointment', date: addDays(day, 5), time: '15:30', repeat: 'none', area: 'personal' })
  p('routines', { title: 'Ten quiet minutes', on: 'types', types: ['free', 'recovery', 'work'], anchor: 'wake', offset: 90, dur: 10 })
  setSettings({ onboarded: true, sample: true })
}
export function clearSample() { for (const c of ['shifts', 'sleeps', 'water', 'walks', 'events', 'days', 'plans', 'routines']) for (const r of all(c)) if (r.sample) del(c, r.id); setSettings({ sample: false }) }
