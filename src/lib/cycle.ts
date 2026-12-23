import { all, getSettings, type Rec } from './store'
import { addDays, diffDays } from './time'

export interface Period extends Rec { start: string; end?: string; note?: string }
export type Phase = 'Menstrual' | 'Follicular' | 'Ovulation' | 'Luteal'
export const periods = () => [...all<Period>('periods')].sort((a, b) => a.start.localeCompare(b.start))
/** Average of up to six recent cycles. Very short or long gaps usually mean a missing entry, so they are left out. */
export function cycleStats() {
  const p = periods(), s = getSettings().cycle, gaps: number[] = []
  for (let i = 1; i < p.length; i++) gaps.push(diffDays(p[i - 1].start, p[i].start))
  const use = gaps.filter(g => g >= 15 && g <= 60).slice(-6)
  const auto = s.mode === 'auto' && use.length >= 2, mean = use.length ? use.reduce((a, b) => a + b, 0) / use.length : 0
  const spread = use.length >= 2 ? Math.max(...use) - Math.min(...use) : 0
  const lens = p.filter(x => x.end).map(x => diffDays(x.start, x.end!) + 1).filter(n => n > 0 && n <= 14).slice(-6)
  return { gaps, count: use.length, length: auto ? Math.round(mean) : s.length, bleed: lens.length >= 2 ? Math.round(lens.reduce((a, b) => a + b, 0) / lens.length) : s.period, spread, min: Math.min(...use), max: Math.max(...use), auto }
}
export function nextPeriods(n = 3) {
  const l = periods().at(-1); if (!l) return []
  const c = cycleStats(), give = Math.max(2, Math.ceil(c.spread / 2))
  return Array.from({ length: n }, (_, i) => { const start = addDays(l.start, c.length * (i + 1)); return { start, end: addDays(start, c.bleed - 1), from: addDays(start, -give - i), to: addDays(start, give + i) } })
}
/** An estimate of where a date falls, or undefined when there is no usable record. */
export function phaseOn(d: string): { day: number; name: Phase; late: number; predicted: boolean } | undefined {
  const p = periods().filter(x => x.start <= d), l = p.at(-1); if (!l) return
  const nx = periods().find(x => x.start > d), c = cycleStats()
  let len = nx ? diffDays(l.start, nx.start) : c.length, day = diffDays(l.start, d) + 1, predicted = false
  if (nx && len > 60) return
  const late = !nx && day > len ? day - len : 0
  if (!nx && late > 0) { if (day > len * 4) return; predicted = true; day = ((day - 1) % len) + 1 }
  const bleed = !predicted && l.end ? diffDays(l.start, l.end) + 1 : c.bleed, ov = len - 14
  return { day, late, predicted, name: day <= bleed ? 'Menstrual' : day < ov - 1 ? 'Follicular' : day <= ov + 1 ? 'Ovulation' : 'Luteal' }
}
export const bleeding = (d: string) => periods().some(p => d >= p.start && d <= (p.end ?? addDays(p.start, cycleStats().bleed - 1)) )
export const SYMPTOMS = ['Cramps', 'Headache', 'Bloating', 'Skin changes', 'Breast tenderness', 'Back pain', 'Appetite', 'Cravings', 'Tiredness', 'Other'] as const
export const MOODS = ['Low', 'Tender', 'Even', 'Good', 'Bright'] as const
export const LEVEL = ['None', 'Mild', 'Moderate', 'Strong']
export interface CycleLog extends Rec { mood?: number; energy?: number; sleep?: number; sym?: Record<string, number>; other?: string; note?: string }
