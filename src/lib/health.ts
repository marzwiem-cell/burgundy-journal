import { all, getSettings, type Rec } from './store'
import { dayOf, dayType } from './day'

export interface Drink extends Rec { at: string; ml: number }
export interface Walk extends Rec { date: string; min: number; km?: number; steps?: number; note?: string; feel?: string }
export const waterOn = (d: string) => all<Drink>('water').reduce((t, w) => t + (dayOf(w.at) === d ? w.ml : 0), 0)
/** Totals per journal day in one pass, for charts. */
export function waterByDay() { const m: Record<string, number> = {}; for (const w of all<Drink>('water')) { const d = dayOf(w.at); m[d] = (m[d] ?? 0) + w.ml } return m }
export const walkOn = (d: string) => all<Walk>('walks').reduce((t, w) => t + (w.date === d ? +w.min || 0 : 0), 0)
export const walkGoal = (d: string) => getSettings().walk[dayType(d)]
export const litres = (ml: number) => (ml >= 1000 ? `${+(ml / 1000).toFixed(2)} L` : `${ml} ml`)
