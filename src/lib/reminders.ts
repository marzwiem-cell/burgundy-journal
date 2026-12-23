import { useEffect } from 'react'
import { useUI } from '../ui/kit'
import { all, getSettings } from './store'
import { bedTime, dayOf, dayStart, eventsOn } from './day'
import { addDays, addMin, diffMin, fmt, nowW } from './time'
import { PRAYERS, prayerTimes } from './prayer'
import { waterOn } from './health'

/**
 * Reminders run while the journal is open in a tab or installed on the phone's
 * home screen. A static website has no server to wake a closed app.
 */
const KEY = 'burgundy-journal:fired'
const fired = (): Record<string, string> => { try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') } catch { return {} } }

export function dueNow(now: string): { id: string; text: string }[] {
  const s = getSettings(), out: { id: string; text: string }[] = [], today = now.slice(0, 10), day = dayOf(now)
  for (let i = 0; i <= 31; i++) {
    const d = addDays(today, i)
    for (const e of eventsOn(d)) {
      if (i === (e.remindDays ?? -1) && now.slice(11) >= '09:00') out.push({ id: `d:${e.id}:${d}`, text: `${e.title}, ${i === 0 ? 'today' : i === 1 ? 'tomorrow' : fmt(d, 'dow')}` })
      if (e.time && e.remindMin) { const m = diffMin(now, `${d}T${e.time}`); if (m >= 0 && m <= e.remindMin) out.push({ id: `m:${e.id}:${d}`, text: `${e.title} at ${e.time}` }) }
    }
  }
  if (s.water.remind && !s.pendingSleep) {
    const start = dayStart(day), last = all('water').filter(w => dayOf(w.at) === day).reduce((a, w) => (w.at > a ? w.at : a), start), k = Math.floor(diffMin(last, now) / s.water.every)
    if (k >= 1 && now < bedTime(day) && waterOn(day) < s.water.goal) out.push({ id: `w:${last}:${k}`, text: 'A glass of water, whenever you like.' })
  }
  if (s.spirit.on && s.spirit.prayers && s.spirit.remind && !s.spirit.pause) {
    const t = prayerTimes(today)
    if (t) for (const p of PRAYERS) { const m = diffMin(t[p.id], now); if (m >= 0 && m <= 10) out.push({ id: `p:${p.id}:${today}`, text: `It is time for ${p.name}.` }) }
  }
  return out
}
export function useReminders() {
  const { toast } = useUI()
  useEffect(() => {
    const run = () => {
      const now = nowW(), f = fired(), list = dueNow(now).filter(x => !f[x.id])
      if (!list.length) return
      for (const x of list) {
        f[x.id] = now; toast(x.text)
        if (getSettings().notify && 'Notification' in window && Notification.permission === 'granted') void navigator.serviceWorker?.getRegistration().then(r => { const o = { body: x.text, icon: './icon-180.png', tag: x.id }; if (r) void r.showNotification('The Burgundy Journal', o); else new Notification('The Burgundy Journal', o) }).catch(() => {})
      }
      const old = addMin(now, -60 * 24 * 40)
      localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(f).filter(([, v]) => v > old))))
    }
    const a = setTimeout(run, 4000), b = setInterval(run, 60000)
    return () => { clearTimeout(a); clearInterval(b) }
  }, [toast])
}
