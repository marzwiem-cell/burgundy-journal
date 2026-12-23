import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from 'adhan'
import { getSettings } from './store'
import { addMin, nowW } from './time'

export const PRAYERS = [{ id: 'fajr', name: 'Fajr' }, { id: 'dhuhr', name: 'Dhuhr' }, { id: 'asr', name: 'Asr' }, { id: 'maghrib', name: 'Maghrib' }, { id: 'isha', name: 'Isha' }] as const
export const METHODS: [string, string][] = [['MuslimWorldLeague', 'Muslim World League'], ['Egyptian', 'Egyptian General Authority'], ['UmmAlQura', 'Umm al-Qura, Makkah'], ['Turkey', 'Diyanet, Turkey'], ['Dubai', 'Dubai'], ['Kuwait', 'Kuwait'], ['Qatar', 'Qatar'], ['Karachi', 'Karachi'], ['Singapore', 'Singapore'], ['NorthAmerica', 'ISNA, North America']]
/** Sunrise and sunset where she is, or in Tunis until a place is chosen. */
export function sunTimes(d: string): { rise: string; set: string } {
  const s = getSettings().spirit, ok = s.lat !== '' && s.lng !== '' && !isNaN(+s.lat) && !isNaN(+s.lng), [y, m, dd] = d.split('-').map(Number)
  const t = new PrayerTimes(new Coordinates(ok ? +s.lat : 36.81, ok ? +s.lng : 10.18), new Date(y, m - 1, dd), CalculationMethod.MuslimWorldLeague())
  return { rise: nowW(t.sunrise), set: nowW(t.sunset) }
}
export const sunDown = (now = nowW()) => { const { rise, set } = sunTimes(now.slice(0, 10)); return now < rise || now >= set }
/** Calculated times for a date, or undefined until a location is set. */
export function prayerTimes(d: string): Record<string, string> | undefined {
  const s = getSettings().spirit
  if (s.lat === '' || s.lng === '' || isNaN(+s.lat) || isNaN(+s.lng)) return
  const p = (CalculationMethod as any)[s.method]?.() ?? CalculationMethod.MuslimWorldLeague()
  p.madhab = s.madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi
  const [y, m, dd] = d.split('-').map(Number)
  const t: any = new PrayerTimes(new Coordinates(+s.lat, +s.lng), new Date(y, m - 1, dd), p)
  return Object.fromEntries(PRAYERS.map(x => [x.id, addMin(nowW(t[x.id]), s.adjust[x.id] ?? 0)]))
}
