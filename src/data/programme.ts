import { all, getSettings, put, type Rec } from '../lib/store'
import { effort, nightBefore, shiftOn } from '../lib/day'
import { addDays, range } from '../lib/time'
import { EX } from './exercises'

export interface Step { ex: string; sets: number; reps?: number; hold?: number; side?: boolean; rest: number }
export interface Session extends Rec { title: string; about: string; warm: Step[]; main: Step[]; cool: Step[]; kind: 'full' | 'short' | 'gentle'; custom?: boolean }
export interface PlanRec extends Rec { date: string; session: string; title: string; status: 'planned' | 'done' | 'removed'; auto?: boolean; moved?: boolean }
export interface WorkoutLog extends Rec { date: string; at: string; session: string; title: string; minutes: number; level: number; kind: string; sets: number; done: { ex: string; sets: number; reps?: number; hold?: number }[]; feel?: string; body?: string; note?: string }

export const LEVELS = [
  { n: 1, name: 'Foundations', about: 'Learning the movements with plenty of rest.', sets: 0, reps: 0, hold: 0, rest: 0 },
  { n: 2, name: 'Settling in', about: 'Two more repetitions, slightly longer holds.', sets: 0, reps: 2, hold: 5, rest: 0 },
  { n: 3, name: 'Growing steady', about: 'A third set of the main exercises.', sets: 1, reps: 2, hold: 5, rest: 0 },
  { n: 4, name: 'Comfortably strong', about: 'More repetitions and slightly shorter rests. Harder variations when you want them.', sets: 1, reps: 4, hold: 10, rest: -10 },
]
const st = (ex: string, o: Partial<Step> = {}): Step => { const d = EX[ex].dose; return { ex, sets: d.sets, reps: d.reps, hold: d.hold, side: d.side, rest: d.rest, ...o } }
export const DEFAULT_SESSIONS: Session[] = [
  { id: 'A', kind: 'full', title: 'Strong foundations', about: 'Legs, chest and middle. The movements you use every day.', warm: [st('march'), st('shoulder-rolls'), st('hip-circles')], main: [st('sit-to-stand'), st('wall-push-up'), st('bridge'), st('heel-taps')], cool: [st('calf-stretch', { hold: 20 }), st('chest-stretch', { hold: 20 }), st('belly-breathing', { hold: 60 })] },
  { id: 'B', kind: 'full', title: 'Posture and core', about: 'Upper back, balance and a steady middle. Good after long hours in a lead apron.', warm: [st('march'), st('arm-circles'), st('cat-cow')], main: [st('row'), st('hip-hinge'), st('bird-dog'), st('wall-slides'), st('calf-raise')], cool: [st('upper-back-stretch'), st('open-book', { reps: 4 }), st('childs-pose', { hold: 30 })] },
  { id: 'C', kind: 'full', title: 'Whole-body stamina', about: 'A little more movement, with no jumping.', warm: [st('march'), st('arm-circles'), st('ankle-circles', { reps: 6 })], main: [st('side-steps'), st('squat', { reps: 6 }), st('step-jack'), st('hip-abduction'), st('knee-plank')], cool: [st('quad-stretch', { hold: 20 }), st('hamstring-stretch', { hold: 20 }), st('belly-breathing', { hold: 60 })] },
  { id: 'A-s', kind: 'short', title: 'Strong foundations, short', about: 'The heart of session A for a lower-energy day.', warm: [st('march', { hold: 45 })], main: [st('sit-to-stand', { sets: 1 }), st('wall-push-up', { sets: 1 }), st('bridge', { sets: 1 })], cool: [st('belly-breathing', { hold: 45 })] },
  { id: 'B-s', kind: 'short', title: 'Posture and core, short', about: 'Ten unhurried minutes for your back and shoulders.', warm: [st('cat-cow', { reps: 6 })], main: [st('row', { sets: 1 }), st('bird-dog', { sets: 1 }), st('wall-slides', { sets: 1 })], cool: [st('childs-pose', { hold: 30 })] },
  { id: 'C-s', kind: 'short', title: 'Whole-body stamina, short', about: 'Just enough to feel warm.', warm: [st('march', { hold: 45 })], main: [st('side-steps', { sets: 1 }), st('squat', { sets: 1, reps: 6 }), st('knee-plank', { sets: 1 })], cool: [st('quad-stretch', { hold: 20 })] },
  { id: 'R', kind: 'gentle', title: 'Soft recovery', about: 'Mobility and breathing for after a night shift or a short sleep. Nothing demanding.', warm: [], main: [st('belly-breathing', { hold: 90 }), st('cat-cow', { reps: 6 }), st('trunk-rotation', { reps: 4 }), st('figure-four', { hold: 20 }), st('neck-release')], cool: [st('legs-up-wall', { hold: 180 })] },
]
export const sessions = (): Session[] => { const c = all<Session>('sessions'); return [...DEFAULT_SESSIONS.map(s => c.find(x => x.id === s.id) ?? s), ...c.filter(x => !DEFAULT_SESSIONS.some(s => s.id === x.id))] }
export const sessionById = (id: string) => sessions().find(s => s.id === id)
export const shortOf = (id: string) => sessionById(`${id}-s`)

/** Applies the current level. Only main exercises of full sessions progress. */
export function atLevel(s: Session, level: number): Session {
  const l = LEVELS[Math.max(0, Math.min(3, level - 1))]
  if (s.kind !== 'full') return s
  return { ...s, main: s.main.map(x => ({ ...x, sets: x.sets + l.sets, reps: x.reps ? x.reps + l.reps : undefined, hold: x.hold ? x.hold + l.hold : undefined, rest: Math.max(20, x.rest + l.rest) })) }
}
export const allSteps = (s: Session) => [...s.warm.map(x => ({ ...x, part: 'Warm-up' })), ...s.main.map(x => ({ ...x, part: 'Main' })), ...s.cool.map(x => ({ ...x, part: 'Cool-down' }))]
const work = (x: Step) => (x.hold ?? (x.reps ?? 8) * 4) * (x.side ? 2 : 1)
export const minutes = (s: Session) => Math.max(3, Math.round(allSteps(s).reduce((t, x) => t + x.sets * (work(x) + 8) + Math.max(0, x.sets - 1) * x.rest + 15, 0) / 60))
export const dose = (x: Step) => `${x.sets > 1 ? `${x.sets} × ` : ''}${x.hold ? (x.hold >= 120 ? `${Math.round(x.hold / 60)} min` : `${x.hold} sec`) : `${x.reps} reps`}${x.side ? ' each side' : ''}`

/**
 * Suggests days for the coming week. Days after a night shift and days with too
 * little sleep are never offered a full session, and sessions are kept apart.
 */
export function suggestWeek(from: string, count: number): { date: string; session: string; title: string }[] {
  const taken = new Set(all<PlanRec>('plans').filter(p => p.status === 'done').map(p => p.date))
  const days = range(from, 7).filter(d => effort(d).ok && !taken.has(d)).map(d => ({ d, score: shiftOn(d) ? 1 : nightBefore(addDays(d, -1)) ? 2 : 3 }))
  const pick: { d: string; score: number }[] = []
  for (const gap of [2, 1]) for (const x of [...days].sort((a, b) => b.score - a.score || a.d.localeCompare(b.d))) {
    if (pick.length >= count) break
    if (!pick.includes(x) && pick.every(p => Math.abs((Date.parse(p.d) - Date.parse(x.d)) / 864e5) >= gap)) pick.push(x)
  }
  const last = all<WorkoutLog>('workouts').filter(w => 'ABC'.includes(w.session[0]) && w.session !== 'R').sort((a, b) => b.at.localeCompare(a.at))[0]
  const order = ['A', 'B', 'C']; let i = last ? order.indexOf(last.session[0]) + 1 : 0
  return pick.sort((a, b) => a.d.localeCompare(b.d)).map(p => {
    const base = order[i++ % 3], id = p.score === 1 ? `${base}-s` : base // a shift later that day means a shorter session
    return { date: p.d, session: id, title: sessionById(id)!.title }
  })
}
export function planWeek(from: string) {
  const s = suggestWeek(from, getSettings().fit.perWeek)
  for (const x of s) put('plans', { ...x, status: 'planned', auto: true })
  return s.length
}
/** Level up only after several sessions that felt comfortable. */
export function readyForNext(): boolean {
  const lv = getSettings().fit.level
  if (lv >= 4) return false
  const l = all<WorkoutLog>('workouts').filter(w => w.level === lv && w.kind === 'full').sort((a, b) => b.at.localeCompare(a.at))
  return l.length >= 6 && l.slice(0, 3).every(w => w.feel === 'Easy' || w.feel === 'Just right')
}
