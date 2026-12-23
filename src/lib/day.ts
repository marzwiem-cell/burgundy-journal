import { all, get, getSettings, put, useColl, useSettings, type Rec } from './store'
import { addDays, addMin, diffMin, dow, nowW, diffDays } from './time'
import { useEffect, useState } from 'react'

/**
 * "Her day" starts when she wakes, not at midnight. A journal day is named
 * after the calendar date of its main waking, and lasts until the next one.
 */
export type DayType = 'work' | 'recovery' | 'free'
export interface Shift extends Rec { date: string; start: string; end: string; kind: 'night' | 'day'; place?: string; note?: string }
export interface Sleep extends Rec { start: string; end: string; kind: 'main' | 'nap'; quality?: number; note?: string }
export interface Block { id: string; title: string; note?: string; anchor: 'wake' | 'shiftStart' | 'shiftEnd' | 'sleep'; offset: number; dur: number; optional?: boolean }
export interface EventRec extends Rec { title: string; date: string; time?: string; end?: string; kind: string; area: string; repeat: 'none' | 'weekly' | 'monthly' | 'yearly'; remindDays?: number; remindMin?: number; note?: string; place?: string }

export const TYPE_LABEL: Record<DayType, string> = { work: 'Working', recovery: 'Post-shift recovery', free: 'Free day' }

export const DEFAULT_TEMPLATES: Record<DayType, Block[]> = {
  work: [
    { id: 'w1', title: 'Wake slowly', note: 'Light, water, a few quiet minutes', anchor: 'wake', offset: 0, dur: 30 },
    { id: 'w2', title: 'First meal', anchor: 'wake', offset: 60, dur: 30 },
    { id: 'w3', title: 'Rest before the shift', note: 'A nap can make the night easier', anchor: 'shiftStart', offset: -270, dur: 75, optional: true },
    { id: 'w4', title: 'Prepare for work', note: 'Uniform, bag, water bottle, food for the night', anchor: 'shiftStart', offset: -120, dur: 30 },
    { id: 'w5', title: 'A proper meal', anchor: 'shiftStart', offset: -85, dur: 30 },
    { id: 'w6', title: 'Meal and water break', anchor: 'shiftStart', offset: 300, dur: 30 },
    { id: 'w7', title: 'Wind down', note: 'Dim light, a shower, something small to eat', anchor: 'shiftEnd', offset: 30, dur: 60 },
  ],
  recovery: [
    { id: 'r1', title: 'Protected sleep', note: 'Dark room, phone on silent, no plans', anchor: 'wake', offset: -420, dur: 420 },
    { id: 'r2', title: 'Wake gently', note: 'No rush. Curtains, water, a warm drink', anchor: 'wake', offset: 0, dur: 40 },
    { id: 'r3', title: 'Water and a nourishing meal', anchor: 'wake', offset: 45, dur: 40 },
    { id: 'r4', title: 'A light walk, if it appeals', anchor: 'wake', offset: 150, dur: 15, optional: true },
    { id: 'r5', title: 'Easy evening meal', anchor: 'wake', offset: 330, dur: 40 },
    { id: 'r6', title: 'Something restful', note: 'A film, a few pages, a bath', anchor: 'wake', offset: 420, dur: 90, optional: true },
  ],
  free: [
    { id: 'f1', title: 'A slow start', note: 'Skincare, water, breakfast whenever it comes', anchor: 'wake', offset: 0, dur: 60 },
    { id: 'f2', title: 'Walk or workout', note: 'Whichever feels kinder today', anchor: 'wake', offset: 120, dur: 40, optional: true },
    { id: 'f3', title: 'Personal project', anchor: 'wake', offset: 210, dur: 75, optional: true },
    { id: 'f4', title: 'Spiritual time', anchor: 'wake', offset: 330, dur: 25, optional: true },
    { id: 'f5', title: 'Friends and family', anchor: 'wake', offset: 420, dur: 120, optional: true },
    { id: 'f6', title: 'Reading', anchor: 'sleep', offset: -75, dur: 45, optional: true },
  ],
}
export const template = (t: DayType): Block[] => getSettings().templates?.[t] ?? DEFAULT_TEMPLATES[t]

export const shiftStart = (s: Shift) => `${s.date}T${s.start}`
export const shiftEnd = (s: Shift) => `${s.end <= s.start ? addDays(s.date, 1) : s.date}T${s.end}`
export const isNight = (s: Shift) => s.end <= s.start || s.start >= '18:00' || s.start < '04:00'
export const shiftOn = (d: string) => all<Shift>('shifts').filter(s => s.date === d).sort((a, b) => a.start.localeCompare(b.start))[0]
/** The night shift that finished on the morning of `d`, if there was one. */
export const nightBefore = (d: string) => all<Shift>('shifts').find(s => s.date === addDays(d, -1) && isNight(s) && shiftEnd(s).slice(0, 10) === d)
export function dayType(d: string): DayType {
  const o = get('days', d)?.type as DayType | undefined
  return o ?? (shiftOn(d) ? 'work' : nightBefore(d) ? 'recovery' : 'free')
}
export function mainSleep(d: string): Sleep | undefined {
  return all<Sleep>('sleeps').filter(s => s.kind === 'main' && s.end.slice(0, 10) === d).sort((a, b) => diffMin(b.start, b.end) - diffMin(a.start, a.end))[0]
}
export function dayStart(d: string): string {
  const s = mainSleep(d)
  if (s) return s.end
  const c = getSettings()
  const w = shiftOn(d)
  let t = nightBefore(d) || dayType(d) === 'recovery' ? c.wakeAfterNight : w ? c.wakeWork : c.wakeFree
  // Whatever the usual wake time, she must be awake at least an hour before a shift.
  if (w) { const latest = addMin(shiftStart(w), -60); if (`${d}T${t}` > latest && latest.slice(0, 10) === d) t = latest.slice(11) }
  return `${d}T${t}`
}
export function dayOf(at: string): string {
  const d = at.slice(0, 10)
  return at >= dayStart(d) ? d : addDays(d, -1)
}
/** When she is likely to sleep at the end of journal day `d`. */
export function bedTime(d: string): string {
  const w = shiftOn(d)
  if (w && isNight(w)) return addMin(shiftEnd(w), 90)
  const b = addMin(dayStart(addDays(d, 1)), -getSettings().sleepHours * 60)
  return b > addMin(dayStart(d), 240) ? b : addMin(dayStart(d), 16 * 60)
}
export const lastSleepMin = (d: string) => { const s = mainSleep(d); return s ? diffMin(s.start, s.end) : undefined }

/** Is a full workout sensible on this day? Used by every automatic suggestion. */
export function effort(d: string): { ok: boolean; why: string } {
  if (nightBefore(d) || dayType(d) === 'recovery') return { ok: false, why: 'You worked last night, so rest comes first.' }
  const m = lastSleepMin(d)
  if (m !== undefined && m < getSettings().fit.minSleep * 60) return { ok: false, why: 'Last night’s sleep was short, so something gentle is kinder.' }
  return { ok: true, why: '' }
}

export function eventsOn(d: string, area?: string): EventRec[] {
  return all<EventRec>('events').filter(e => {
    if (area && e.area !== area) return false
    if (d < e.date) return false
    if (e.repeat === 'yearly') return e.date.slice(5) === d.slice(5) || (e.date.slice(5) === '02-29' && d.slice(5) === '02-28' && new Date(+d.slice(0, 4), 1, 29).getMonth() !== 1)
    if (e.repeat === 'monthly') { const end = addDays(d, 1).slice(8) === '01'; return e.date.slice(8) === d.slice(8) || (end && e.date.slice(8) > d.slice(8)) }
    if (e.repeat === 'weekly') return dow(e.date) === dow(d)
    return e.date === d
  }).sort((a, b) => (a.time || '').localeCompare(b.time || ''))
}
export function routinesOn(d: string) {
  return all('routines').filter(r => !r.off && (r.on === 'types' ? r.types?.includes(dayType(d)) : r.on === 'days' ? r.days?.includes(dow(d)) : diffDays(r.from ?? d, d) >= 0 && diffDays(r.from ?? d, d) % (r.every || 1) === 0))
}

export interface Item { id: string; at?: string; end?: string; title: string; note?: string; kind: 'work' | 'sleep' | 'plan' | 'appointment' | 'routine' | 'movement' | 'film'; optional?: boolean; to?: string }
export function plan(d: string): Item[] {
  const w = shiftOn(d), wake = dayStart(d), out: Item[] = []
  const base = { wake, sleep: bedTime(d), shiftStart: w && shiftStart(w), shiftEnd: w && shiftEnd(w) }
  const place = (b: { anchor: Block['anchor']; offset: number; dur: number }) => { const a = base[b.anchor]; if (!a) return; const at = addMin(a, b.offset); return { at, end: addMin(at, b.dur) } }
  for (const b of template(dayType(d))) {
    const t = place(b)
    if (!t) continue
    // On short work days, skip pieces that would fall before waking.
    if (b.anchor === 'shiftStart' && t.at < wake) continue
    out.push({ id: b.id, ...t, title: b.title, note: b.note, optional: b.optional, kind: b.id === 'r1' ? 'sleep' : 'plan' })
  }
  const s = mainSleep(d)
  if (s) { const i = out.findIndex(x => x.id === 'r1'); if (i >= 0) out[i] = { ...out[i], at: s.start, end: s.end, title: 'Slept' } }
  if (w) out.push({ id: 'shift', at: base.shiftStart, end: base.shiftEnd, title: isNight(w) ? 'Night shift' : 'Shift', note: [w.place, w.note].filter(Boolean).join('. '), kind: 'work' })
  out.push({ id: 'bed', at: base.sleep, title: 'Sleep', note: 'A gentle suggestion', kind: 'sleep' })
  for (const r of routinesOn(d)) { const t = r.time ? { at: r.time < wake.slice(11) ? `${addDays(d, 1)}T${r.time}` : `${d}T${r.time}` } : place(r as any); out.push({ id: 'r-' + r.id, ...t, title: r.title, note: r.note, kind: 'routine' }) }
  for (const e of eventsOn(d)) out.push({ id: 'e-' + e.id, at: e.time ? `${d}T${e.time}` : undefined, end: e.end ? `${d}T${e.end}` : undefined, title: e.title, note: [e.place, e.note].filter(Boolean).join('. '), kind: 'appointment', to: '/dates' })
  for (const p of all('plans')) if (p.date === d && p.status !== 'removed') out.push({ id: 'p-' + p.id, title: p.title, note: p.status === 'done' ? 'Completed' : undefined, kind: 'movement', to: '/wellness/workout' })
  for (const m of all('nights')) if (m.date === d) out.push({ id: 'm-' + m.id, at: m.time ? `${d}T${m.time}` : undefined, title: `Movie night: ${m.title}`, note: m.snacks, kind: 'film', to: '/cinema/nights' })
  return out.sort((a, b) => (a.at ?? '').localeCompare(b.at ?? ''))
}

export function useNow() {
  const [n, set] = useState(nowW)
  useEffect(() => { const t = setInterval(() => set(nowW()), 15e3); const f = () => set(nowW()); document.addEventListener('visibilitychange', f); return () => { clearInterval(t); document.removeEventListener('visibilitychange', f) } }, [])
  return n
}
/** Subscribes to everything the current day depends on. */
export function useToday() {
  const n = useNow(); useSettings(); useColl('shifts'); useColl('sleeps'); useColl('days')
  const live = nowW()
  return { now: live > n ? live : n, day: dayOf(live) }
}
export interface DayRec extends Rec { priorities?: { text: string; note?: string; done?: boolean }[]; feeling?: string; need?: string; grateful?: string; done?: Record<string, boolean>; skin?: Record<string, Record<string, boolean>>; prayers?: Record<string, boolean>; adhkar?: Record<string, Record<string, number>>; habits?: Record<string, boolean>; own?: Record<string, number>; quran?: Record<string, boolean>; gentle?: boolean; mood?: string; type?: DayType }
export const useDay = (d: string): DayRec => useColl<DayRec>('days').find(r => r.id === d) ?? { id: d }
export const patchDay = (d: string, p: Partial<DayRec>) => put('days', { ...get('days', d), ...p, id: d })

export function greeting(now: string, day: string, name: string) {
  const s = getSettings(), start = dayStart(day), since = diffMin(start, now), w = shiftOn(day), nm = name ? `, ${name}` : ''
  if (s.pendingSleep) return `Sleep well${nm}`
  if (w && now >= shiftStart(w) && now < shiftEnd(w)) return isNight(w) ? `A steady night to you${nm}` : `A good shift to you${nm}`
  if (w && isNight(w) && now >= shiftEnd(w)) return `Welcome home${nm}`
  if (since < 180) return mainSleep(day) || since >= 0 ? `Good waking${nm}` : `Hello${nm}`
  if (now >= addMin(bedTime(day), -90)) return `A quiet close to the day${nm}`
  if (since < 480) return `Lovely to see you${nm}`
  return `Good evening${nm}`.replace('Good evening', +now.slice(11, 13) >= 17 || +now.slice(11, 13) < 4 ? 'Good evening' : 'Hello again')
}
const LINES: Record<string, string[]> = {
  work: ['One calm thing at a time. The night will pass.', 'Pack something you will be happy to eat at three in the morning.', 'You look after people all night. Let the small things here be easy.', 'Drink some water before you go. The rest can wait.'],
  recovery: ['Rest is the plan today.', 'Nothing here needs you to hurry.', 'Sleep first. Everything else is optional.', 'A slow day still counts as a day well spent.'],
  free: ['The day begins whenever you do.', 'Pick one thing that would feel good, and let that be enough.', 'There is room today for something you enjoy.', 'You are allowed to leave space on the page.'],
}
export const encouragement = (d: string) => { const l = LINES[dayType(d)]; return l[Math.abs(diffDays('2026-01-01', d)) % l.length] }
