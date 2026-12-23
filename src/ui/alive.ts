import { useEffect, useSyncExternalStore } from 'react'
import { getSettings, useSettings } from '../lib/store'

/** The journal's movement. Pages are complete the moment they are drawn; this only plays on top, so no tap ever waits. */
const quiet = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement
export const motion = () => (quiet.matches || getSettings().motion === 'off' ? 'off' : getSettings().motion === 'calm' ? 'calm' : 'full')
export const still = () => motion() === 'off'
const EASE = 'cubic-bezier(.25,.8,.3,1)', rnd = (a: number, b: number) => a + Math.random() * (b - a)
const HUES = ['#b5485b', '#d99a9a', '#efd0c6', '#8d2238', '#d3b57c']

function petal(x: number, y: number, frames: Keyframe[], duration: number, delay = 0, size = 9) {
  const p = document.createElement('i'); p.className = 'petal'; p.setAttribute('aria-hidden', 'true')
  p.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size * .76}px;background:${HUES[Math.floor(Math.random() * HUES.length)]}`
  document.body.append(p)
  const a = p.animate(frames, { duration, delay, easing: 'ease-out', fill: 'both' }); a.onfinish = a.oncancel = () => p.remove(); airborne.add(a); void a.finished.catch(() => {}).then(() => airborne.delete(a))
}
/** A few petals around something just done. */
export function burst(e: Element) {
  if (still()) return
  const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, q = Math.min(r.width, 64) / 2 + 4, t0 = rnd(0, 6)
  for (let i = 0; i < 7; i++) { const a = t0 + (i * 2 * Math.PI) / 7, d = q + rnd(8, 20), c = Math.cos(a), s = Math.sin(a); petal(x - 4, y - 4, [{ transform: `translate(${c * q * .6}px,${s * q * .6}px) rotate(${a}rad) scale(.3)`, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: `translate(${c * d}px,${s * d + 9}px) rotate(${a + 1.6}rad) scale(1)`, opacity: 0 }], 900, i * 14, 8) }
}
const airborne = new Set<Animation>()
/** A slow fall of petals when something is complete. */
export function fall(n = 18) {
  if (still()) return
  const w = innerWidth, h = innerHeight
  for (let i = 0; i < n; i++) { const d = rnd(26, 76), s = Math.random() < .5 ? -1 : 1, r = rnd(0, 360), x = w * (.04 + (.92 * (i + Math.random())) / n)
    petal(x, -16, [{ transform: `rotate(${r}deg)`, opacity: 0 }, { opacity: .95, offset: .12 }, { transform: `translate(${s * d}px,${h * .36}px) rotate(${r + 110}deg) scaleY(.6)`, offset: .36 }, { transform: `translate(${-s * d * .5}px,${h * .7}px) rotate(${r + 200}deg)`, opacity: .85, offset: .7 }, { transform: `translate(${s * d * .6}px,${h + 26}px) rotate(${r + 330}deg) scaleY(.7)`, opacity: 0 }], rnd(4000, 6400), i * 110, rnd(8, 14)) }
}

/** Cards arrive one after the other, and those further down when they are reached. */
const BLOCK = '.leaf,.arr,main section,main header'
function watchArrivals(main: HTMLElement) {
  let turn = 0, clear = 0
  const play = (e: Element) => { const i = Math.min(turn++, 7); clearTimeout(clear); clear = window.setTimeout(() => { turn = 0 }, 90); e.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: i * 55, easing: EASE, fill: 'backwards' }) }
  const io = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { io.unobserve(x.target); play(x.target) } }))
  const take = (n: Element) => {
    if (still()) return
    const l = n.matches(BLOCK) ? [n] : [...n.querySelectorAll(BLOCK)].filter(e => { const up = e.parentElement?.closest(BLOCK); return !up || !n.contains(up) })
    // A wide section with several cards lets each card come by itself.
    for (const e of l.flatMap(e => { const c = e.matches('section:not(.leaf)') ? [...e.querySelectorAll('.leaf,.arr')] : []; return c.length ? c : [e] })) if (e.getBoundingClientRect().top < innerHeight) play(e); else io.observe(e)
  }
  take(main)
  const mo = new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n instanceof HTMLElement && n.isConnected && !n.parentElement?.closest('.leaf')) take(n) })
  mo.observe(main, { childList: true, subtree: true })
  return () => { io.disconnect(); mo.disconnect() }
}

export function useAlive(room: boolean, ready: boolean) {
  const s = useSettings()
  useEffect(() => { const f = () => { root.dataset.motion = motion(); if (still()) airborne.forEach(a => a.cancel()) }; f(); quiet.addEventListener('change', f); return () => quiet.removeEventListener('change', f) }, [s.motion])
  useEffect(() => {
    // Things that move by themselves rest when nobody has touched the journal for a minute.
    let t = 0; const wake = () => { delete root.dataset.idle; clearTimeout(t); t = window.setTimeout(() => { root.dataset.idle = '1' }, 60000) }
    const tick = (e: Event) => { const x = e.target as HTMLInputElement; if (x.checked && x.matches?.('.check,.tile input')) burst(x.closest('.tile') ?? x) }
    const ev = ['pointerdown', 'keydown', 'scroll'] as const
    ev.forEach(k => addEventListener(k, wake, { passive: true })); document.addEventListener('change', tick); wake()
    return () => { clearTimeout(t); ev.forEach(k => removeEventListener(k, wake)); document.removeEventListener('change', tick) }
  }, [])
  useEffect(() => { const m = document.getElementById('main'); if (m && !room && ready) return watchArrivals(m) }, [room, ready])
}
const noSub = () => () => {}
export const useStill = () => { useSettings(); return useSyncExternalStore(noSub, still) }
