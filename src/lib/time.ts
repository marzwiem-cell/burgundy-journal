/**
 * All dates in the journal are plain wall-clock strings: 'YYYY-MM-DD' and
 * 'YYYY-MM-DDTHH:mm'. They sort alphabetically, survive backups unchanged and
 * never jump when a device changes time zone. Only `nowW` looks at a clock.
 */
let zone: string | undefined
export const setZone = (z?: string) => { zone = z && z !== 'auto' ? z : undefined }

export function nowW(d = new Date()): string {
  const p = new Intl.DateTimeFormat('en-CA', {
    timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(d)
  const g = (t: string) => p.find(x => x.type === t)!.value
  return `${g('year')}-${g('month')}-${g('day')}T${g('hour')}:${g('minute')}`
}
export const today = () => nowW().slice(0, 10)
const ms = (s: string) => Date.parse((s.length === 10 ? s + 'T00:00' : s.slice(0, 16)) + ':00Z')
const iso = (n: number) => new Date(n).toISOString()
export const addDays = (d: string, n: number) => iso(ms(d.slice(0, 10)) + n * 864e5).slice(0, 10)
export const addMin = (dt: string, n: number) => iso(ms(dt) + n * 6e4).slice(0, 16)
export const diffMin = (a: string, b: string) => Math.round((ms(b) - ms(a)) / 6e4)
export const diffDays = (a: string, b: string) => Math.round((ms(b.slice(0, 10)) - ms(a.slice(0, 10))) / 864e5)
/** 0 = Monday … 6 = Sunday */
export const dow = (d: string) => (new Date(ms(d.slice(0, 10))).getUTCDay() + 6) % 7
export const weekStart = (d: string) => addDays(d, -dow(d))
export const monthOf = (d: string) => d.slice(0, 7)
export const addMonths = (m: string, n: number) => {
  const [y, mo] = m.split('-').map(Number)
  return iso(Date.UTC(y, mo - 1 + n, 1)).slice(0, 7)
}
export const daysIn = (m: string) => { const [y, mo] = m.split('-').map(Number); return new Date(Date.UTC(y, mo, 0)).getUTCDate() }
export const range = (a: string, n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => addDays(a, i))
export const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const DOW_LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { ...o, timeZone: 'UTC' })
const F = {
  long: f({ weekday: 'long', day: 'numeric', month: 'long' }),
  full: f({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
  med: f({ day: 'numeric', month: 'short', year: 'numeric' }),
  short: f({ day: 'numeric', month: 'short' }),
  dow: f({ weekday: 'short', day: 'numeric', month: 'short' }),
  month: f({ month: 'long', year: 'numeric' }),
}
export const fmt = (d: string | undefined, k: keyof typeof F = 'med') => (d ? F[k].format(ms(d.length === 7 ? d + '-01' : d)) : '')
export const hm = (dt: string) => (dt.length > 5 ? dt.slice(11, 16) : dt)
export const dur = (m: number) => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? (r ? `${h} h ${r} min` : `${h} h`) : `${r} min` }
export const relDay = (d: string, t = today()) => {
  const n = diffDays(t, d)
  return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n > 0 ? `In ${n} days` : `${-n} days ago`
}
