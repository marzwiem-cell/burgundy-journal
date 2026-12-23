import { all, getSettings, type Rec } from './store'

export interface Tx extends Rec { date: string; type: 'expense' | 'income'; amount: number; cat: string; method?: string; note?: string }
export interface Fund extends Rec { name: string; kind: 'fund' | 'goal'; target?: number; by?: string; monthly?: number; note?: string; archived?: boolean }
export interface Move extends Rec { fund: string; date: string; amount: number; note?: string }
export interface Bill extends Rec { title: string; amount?: number; date: string; repeat: 'none' | 'weekly' | 'monthly' | 'yearly'; cat?: string; type: 'expense' | 'income' }

/** Sums are made in thousandths, so 0.1 + 0.2 is 0.3 and millimes stay exact. */
export const sum = (l: (number | undefined)[]) => l.reduce<number>((t, x) => t + Math.round((Number(x) || 0) * 1000), 0) / 1000
const digits = (c: string) => { try { return new Intl.NumberFormat('en', { style: 'currency', currency: c }).resolvedOptions().maximumFractionDigits ?? 2 } catch { return 2 } }
export function money(n: number, cur = getSettings().currency) {
  const d = digits(cur), whole = Number.isInteger(n)
  return `${n.toLocaleString('en-GB', { minimumFractionDigits: whole ? 0 : d, maximumFractionDigits: d }).replace('-', '−')} ${cur}`
}
export const fundBalance = (id: string) => sum(all<Move>('moves').filter(m => m.fund === id).map(m => m.amount))
export function monthTotals(m: string) {
  const t = all<Tx>('tx').filter(x => x.date.startsWith(m)), of = (k: string) => sum(t.filter(x => x.type === k).map(x => x.amount))
  const income = of('income'), expense = of('expense'), cats: Record<string, number> = {}
  for (const x of t) if (x.type === 'expense') cats[x.cat] = sum([cats[x.cat], x.amount])
  return { income, expense, balance: sum([income, -expense]), saved: sum(all<Move>('moves').filter(x => x.date.startsWith(m)).map(x => x.amount)), cats, list: t }
}
