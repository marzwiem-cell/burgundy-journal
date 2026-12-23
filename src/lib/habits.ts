import type { IconName } from '../data/icons'
import { all, get, getSettings, type Rec } from './store'
import { walkGoal, walkOn, waterOn } from './health'
import type { DayRec } from './day'
import { ADHKAR } from '../data/adhkar'
import { PRAYERS } from './prayer'
import { dow } from './time'

/** A habit of her own. An empty list of days means every day; a goal of 1 is simply ticked. */
export interface Habit extends Rec { name: string; icon: IconName; goal: number; unit?: string; days: number[]; gentle?: boolean; from: string; until?: string; order: string }
export const HABIT_ICONS: [IconName, string][] = [['leaf', 'Leaf'], ['rose', 'Rose'], ['flame', 'Flame'], ['walk', 'Movement'], ['stretch', 'Stretch'], ['drop', 'Drop'], ['sleep', 'Sleep'], ['cup', 'Cup'], ['library', 'Book'], ['edit', 'Pen'], ['timer', 'Timer'], ['care', 'Lotus'], ['wave', 'Wave'], ['home', 'Home'], ['heart', 'Heart'], ['paw', 'Paw'], ['finance', 'Purse'], ['bell', 'Bell']]
const day = (d: string) => get<DayRec>('days', d)
export const ownOn = (d: string) => all<Habit>('habits').filter(h => (day(d)?.own?.[h.id] ?? 0) > 0 || (d >= h.from && (!h.until || d < h.until) && (!h.days.length || h.days.includes(dow(d))) && (!day(d)?.gentle || h.gentle))).sort((a, b) => a.order.localeCompare(b.order))
export const doneOf = (h: Habit, d: string) => Math.min(1, (day(d)?.own?.[h.id] ?? 0) / Math.max(1, h.goal))

export const adhkarDone = (d: string, w: 'morning' | 'evening') => { const c = day(d)?.adhkar?.[w] ?? {}, l = getSettings().spirit[w]; return l.length > 0 && l.every(id => (c[id] ?? 0) >= (ADHKAR.find(a => a.id === id)?.count ?? 1)) }
export const careShare = (d: string) => { const st = all('skinsteps'); return st.length ? st.filter(s => day(d)?.skin?.[s.part]?.[s.id]).length / st.length : 0 }
export interface Part { k: string; label: string; icon: IconName; to: string; share: number }
/** The rooms that keep a daily rhythm. Prayer steps aside during menstruation mode, and is never counted as missed. */
export function parts(d: string): Part[] {
  const s = getSettings(), r = day(d), o: Part[] = [], rest = s.spirit.pause
  if (s.spirit.on) {
    if (s.spirit.prayers && !rest) o.push({ k: 'prayers', label: 'Prayers', icon: 'spiritual', to: '/spiritual/prayer', share: PRAYERS.filter(p => r?.prayers?.[p.id]).length / 5 })
    if (!rest) o.push({ k: 'quran', label: 'Qur’an', icon: 'quran', to: '/spiritual/quran', share: PRAYERS.filter(p => r?.quran?.[p.id]).length / 5 })
    o.push({ k: 'adhkar', label: 'Adhkar', icon: 'mesbaha', to: '/spiritual/adhkar', share: (+adhkarDone(d, 'morning') + +adhkarDone(d, 'evening')) / 2 })
  }
  if (s.modules.wellness) {
    o.push({ k: 'water', label: 'Water', icon: 'glass', to: '/wellness/hydration', share: Math.min(1, waterOn(d) / Math.max(1, s.water.goal)) })
    o.push({ k: 'walk', label: 'Walk', icon: 'walk', to: '/wellness/walking', share: Math.min(1, walkOn(d) / Math.max(1, walkGoal(d))) })
    o.push({ k: 'care', label: 'Skincare', icon: 'care', to: '/wellness/skincare', share: careShare(d) })
  }
  return o
}
/** How full a day was, only for the height of its flower. */
export function fullness(d: string) {
  const l = [...parts(d).map(p => p.share), ...ownOn(d).map(h => doneOf(h, d))], any = l.some(x => x > 0)
  return any ? Math.min(1, l.reduce((t, x) => t + x, 0) / Math.max(3, l.length * .7)) : 0
}
