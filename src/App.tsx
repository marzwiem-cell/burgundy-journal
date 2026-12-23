import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { NAV, visible } from './nav'
import { setErrorHandler, useSettings } from './lib/store'
import { Button, Loading, Sheet, useUI } from './ui/kit'
import { Peke } from './ui/Peke'
import { Air } from './ui/Air'
import { useAlive } from './ui/alive'
import { Ico } from './ui/art'
import { SoundChip, SoundFloat } from './ui/Sounds'
import { stopSound } from './lib/sound'
import { sunDown } from './lib/prayer'
import { LockGate } from './ui/Lock'
import { useReminders } from './lib/reminders'
import Home from './pages/Home'

const P = {
  Onboarding: lazy(() => import('./pages/Onboarding')), Schedule: lazy(() => import('./pages/Schedule')), Skincare: lazy(() => import('./pages/Skincare')),
  Hydration: lazy(() => import('./pages/Hydration')), Walking: lazy(() => import('./pages/Walking')), Workout: lazy(() => import('./pages/Workout')), Player: lazy(() => import('./pages/Player')),
  Exercise: lazy(() => import('./pages/Exercise')), Cycle: lazy(() => import('./pages/Cycle')), Spiritual: lazy(() => import('./pages/Spiritual')), Vision: lazy(() => import('./pages/Vision')),
  Cinema: lazy(() => import('./pages/Cinema')), Library: lazy(() => import('./pages/Library')), Reader: lazy(() => import('./pages/Reader')), Finances: lazy(() => import('./pages/Finances')),
  Dates: lazy(() => import('./pages/Dates')), Memories: lazy(() => import('./pages/Memories')), Review: lazy(() => import('./pages/Review')), Pet: lazy(() => import('./pages/Pet')), Work: lazy(() => import('./pages/Work')), Settings: lazy(() => import('./pages/Settings')),
  Habits: lazy(() => import('./pages/Habits')), Wishes: lazy(() => import('./pages/Wishes')), Groceries: lazy(() => import('./pages/Groceries')),
}

class Boundary extends Component<{ children: ReactNode; k: string }, { err?: Error; k: string }> {
  state = { k: this.props.k } as { err?: Error; k: string }
  static getDerivedStateFromError(err: Error) { return { err } }
  static getDerivedStateFromProps(p: { k: string }, s: { k: string }) { return p.k !== s.k ? { err: undefined, k: p.k } : null }
  render() {
    if (!this.state.err) return this.props.children
    return <div className="py-16"><h2>This page could not be opened</h2><p className="note mt-3">Your records are safe. Reloading usually helps, especially just after an update.</p><p className="note mt-2">Details: {this.state.err.message}</p><Button className="mt-6" onClick={() => location.reload()}>Reload</Button></div>
  }
}

function Spine() {
  const s = useSettings(), { pathname } = useLocation()
  return (
    <aside className="fixed inset-y-3 left-3 z-30 hidden w-[15.5rem] flex-col overflow-y-auto rounded-[30px] shadow-[0_24px_50px_-24px_rgb(67_12_26/0.7)] lg:flex" style={{ background: 'linear-gradient(170deg, #6a1a2d, #4a0f1e 55%, #3b0b18)', color: '#f0dfcf', scrollbarColor: '#7a3344 transparent' }}>
      <Link to="/" className="block px-7 pt-8 pb-5"><span className="font-display block text-[1.7rem] leading-[1.02]" style={{ color: '#fbf3e6' }}>The Burgundy<br /><i>Journal</i></span></Link>
      <nav aria-label="Main" className="flex-1 px-3.5 pt-1 pb-6">
        {visible(s).map(n => { const here = n.to === '/' ? pathname === '/' : pathname.startsWith(n.to); return (
          <div key={n.to}>
            <NavLink to={n.sub ? n.sub[0].to : n.to} end={n.to === '/'} className={`group my-0.5 flex items-center gap-3 rounded-full px-3.5 py-[0.52rem] text-[0.95rem] transition-colors duration-300 hover:bg-white/10 ${here ? 'bg-white/14 text-[#fff7ea]' : 'text-[#ead5c8]'}`}>
              <span className="transition-transform duration-300 group-hover:-translate-y-px group-hover:scale-110" style={{ color: here ? '#e8cf9b' : '#d8b6a8' }}><Ico n={n.icon} size={21} sw={1.3} /></span>{n.label}
            </NavLink>
            {n.sub && here && <div className="mb-2 ml-[3.1rem] grid">{n.sub.map(x => <NavLink key={x.to} to={x.to} className={({ isActive }) => `py-1.5 text-[0.9rem] transition-colors hover:text-[#fff7ea] ${isActive ? 'text-[#e8cf9b]' : 'text-[#e4cbbd]'}`}>{x.label}</NavLink>)}</div>}
          </div>
        )})}
      </nav>
      {s.mascot && <div className="px-7 pb-5"><Peke pose="sit" className="h-16 w-auto" /></div>}
    </aside>
  )
}
function Dock() {
  const s = useSettings(), [open, set] = useState(false), { pathname } = useLocation()
  useEffect(() => set(false), [pathname])
  const items = visible(s), main = ['/', '/schedule', s.modules.wellness ? '/wellness' : '/dates', s.spirit.on ? '/spiritual' : '/library'].map(t => items.find(i => i.to === t)).filter(Boolean) as typeof NAV
  const short: Record<string, string> = { '/schedule': 'Schedule', '/wellness': 'Wellness', '/spiritual': 'Spiritual', '/dates': 'Dates' }
  const at = main.findIndex(n => (n.to === '/' ? pathname === '/' : pathname.startsWith(n.to))), i = at < 0 ? 4 : at, cell = 'relative flex flex-col items-center gap-1 rounded-[22px] pt-2 pb-1.5 text-[0.72rem] transition-colors duration-300 active:scale-95'
  return (
    <>
      <nav aria-label="Main" className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 grid grid-cols-5 rounded-[28px] p-1.5 shadow-[0_18px_36px_-14px_rgb(67_12_26/0.75)] lg:hidden" style={{ background: 'linear-gradient(170deg, #6a1a2d, #430c1a)' }}>
        <i aria-hidden className="absolute inset-y-1.5 left-1.5 rounded-[22px] bg-white/13" style={{ width: 'calc((100% - 0.75rem) / 5)', transform: `translateX(${i * 100}%)`, transition: 'transform .45s cubic-bezier(.3,1.2,.5,1)' }} />
        {main.map((n, j) => <NavLink key={n.to} to={n.sub ? n.sub[0].to : n.to} end={n.to === '/'} className={cell} style={{ color: j === i ? '#f0d9a8' : '#ead5c8' }}><Ico n={n.icon} size={22} sw={1.35} />{short[n.to] ?? n.label}</NavLink>)}
        <button onClick={() => set(true)} className={cell} style={{ color: i === 4 ? '#f0d9a8' : '#ead5c8' }}><Ico n="more" size={22} sw={2} />More</button>
      </nav>
      {open && <Sheet title="All rooms" onClose={() => set(false)}><div className="-mx-1 overflow-y-auto px-1 pb-1"><nav aria-label="All sections" className="tiles" style={{ ['--n' as any]: 3 }}>{items.map(n => <Link key={n.to} to={n.sub ? n.sub[0].to : n.to} onClick={() => set(false)} className={`tile ${(n.to === '/' ? pathname === '/' : pathname.startsWith(n.to)) ? 'on' : ''}`}><Ico n={n.icon} size={29} sw={1.2} /><span>{n.label}</span></Link>)}</nav>
        <div className="mt-5"><SoundChip /></div></div></Sheet>}
    </>
  )
}
/** On a phone the four parts of the studio stay one tap away. */
function Strip() {
  const { pathname } = useLocation(), n = NAV.find(x => x.sub && pathname.startsWith(x.to))
  return n ? <nav aria-label={n.label} className="tiles strip mb-7" style={{ ['--n' as any]: 4 }}>{n.sub!.map(x => <Link key={x.to} to={x.to} aria-current={pathname.startsWith(x.to) ? 'page' : undefined} className={`tile !py-3 ${pathname.startsWith(x.to) ? 'on' : ''}`}><Ico n={x.icon} size={24} sw={1.3} /><span>{x.label.replace(' Studio', '')}</span></Link>)}</nav> : null
}

export default function App() {
  const s = useSettings(), { toast } = useUI(), { pathname } = useLocation()
  useEffect(() => setErrorHandler(toast), [toast])
  useEffect(() => {
    const m = matchMedia('(prefers-color-scheme: dark)')
    const f = () => { const e = document.documentElement, t = s.theme === 'evening' || (s.theme === 'auto' && m.matches) || (s.theme === 'sun' && sunDown()) ? 'evening' : 'ivory'; if (e.dataset.theme === t) return; e.dataset.theme = t; document.querySelector('meta[name=theme-color]')?.setAttribute('content', t === 'evening' ? '#1b1020' : '#fbf3e8') }
    f(); m.addEventListener('change', f); const i = setInterval(f, 6e4); document.addEventListener('visibilitychange', f)
    return () => { m.removeEventListener('change', f); clearInterval(i); document.removeEventListener('visibilitychange', f) }
  }, [s.theme, s.spirit.lat, s.spirit.lng])
  // Silence for the Qur'an, the adhkar and the misbaha.
  useEffect(() => { if (/^\/spiritual\/(mushaf|adhkar|misbaha|istighfar)/.test(pathname)) stopSound(0.8) }, [pathname])
  useEffect(() => { if (!/^\/(library\/.|vision\/.)/.test(pathname)) scrollTo(0, 0); const n = visible(s).find(x => x.to !== '/' && pathname.startsWith(x.to)); document.title = n ? `${n.label} · The Burgundy Journal` : 'The Burgundy Journal' }, [pathname]) // eslint-disable-line
  useReminders()
  const room = pathname.startsWith('/read/') || pathname.startsWith('/workout/play')
  useAlive(room, s.onboarded && pathname !== '/welcome')
  if (!s.onboarded && pathname !== '/welcome') return <Navigate to="/welcome" replace />
  if (pathname === '/welcome') return <><Air /><Suspense fallback={<Loading />}><P.Onboarding /></Suspense></>
  const body = (
    <Boundary k={pathname}><Suspense fallback={<Loading />}><Routes>
      <Route path="/" element={<Home />} />
      <Route path="/schedule/:tab?" element={<P.Schedule />} />
      <Route path="/wellness" element={<Navigate to="/wellness/skincare" replace />} />
      <Route path="/wellness/skincare/:tab?" element={<P.Skincare />} />
      <Route path="/wellness/hydration" element={<P.Hydration />} />
      <Route path="/wellness/walking" element={<P.Walking />} />
      <Route path="/wellness/workout/:tab?" element={<P.Workout />} />
      <Route path="/wellness/exercise/:id" element={<P.Exercise />} />
      <Route path="/workout/play/:id" element={<P.Player />} />
      <Route path="/cycle/:tab?" element={<LockGate scope="cycle"><P.Cycle /></LockGate>} />
      <Route path="/spiritual/:tab?" element={<P.Spiritual />} />
      <Route path="/vision/:id?" element={<P.Vision />} />
      <Route path="/cinema/:tab?" element={<P.Cinema />} />
      <Route path="/library/:tab?" element={<P.Library />} />
      <Route path="/read/:id" element={<P.Reader />} />
      <Route path="/finances/:tab?" element={<P.Finances />} />
      <Route path="/dates" element={<P.Dates />} />
      <Route path="/memories" element={<P.Memories />} />
      <Route path="/review" element={<P.Review />} />
      <Route path="/habits" element={<P.Habits />} />
      <Route path="/wishes" element={<P.Wishes />} />
      <Route path="/groceries" element={<P.Groceries />} />
      <Route path="/pet/:tab?" element={<P.Pet />} />
      <Route path="/work" element={<P.Work />} />
      <Route path="/settings/:tab?" element={<P.Settings />} />
      <Route path="*" element={<div className="py-16"><h2>This page is blank</h2><p className="note mt-3">There is nothing at this address.</p><Link className="btn btn-primary mt-6" to="/">Back to Home</Link></div>} />
    </Routes></Suspense></Boundary>
  )
  return (
    <LockGate scope="all">
      {room ? <>{body}<SoundFloat /></> : (
        <>
          <Air />
          <a href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }} className="btn btn-primary fixed top-2 left-2 z-50 -translate-y-20 focus:translate-y-0">Skip to the page</a>
          <Spine /><Dock /><SoundFloat />
          <div className="lg:pl-[16.5rem]"><main id="main" tabIndex={-1} className="mx-auto max-w-[72rem] px-5 pt-8 pb-36 outline-none sm:px-8 lg:px-12 lg:pt-12 lg:pb-20"><div key={pathname.split('/').slice(0, 3).join('/')}><Strip />{body}</div></main></div>
        </>
      )}
    </LockGate>
  )
}
