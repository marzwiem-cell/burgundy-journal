import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { NAV, visible } from './nav'
import { setErrorHandler, useSettings } from './lib/store'
import { Button, Loading, Sheet, useUI } from './ui/kit'
import { Peke } from './ui/Peke'
import { LockGate } from './ui/Lock'
import { useReminders } from './lib/reminders'
import Home from './pages/Home'

const P = {
  Onboarding: lazy(() => import('./pages/Onboarding')), Schedule: lazy(() => import('./pages/Schedule')), Skincare: lazy(() => import('./pages/Skincare')),
  Hydration: lazy(() => import('./pages/Hydration')), Walking: lazy(() => import('./pages/Walking')), Workout: lazy(() => import('./pages/Workout')), Player: lazy(() => import('./pages/Player')),
  Exercise: lazy(() => import('./pages/Exercise')), Cycle: lazy(() => import('./pages/Cycle')), Spiritual: lazy(() => import('./pages/Spiritual')), Vision: lazy(() => import('./pages/Vision')),
  Cinema: lazy(() => import('./pages/Cinema')), Library: lazy(() => import('./pages/Library')), Reader: lazy(() => import('./pages/Reader')), Finances: lazy(() => import('./pages/Finances')),
  Dates: lazy(() => import('./pages/Dates')), Memories: lazy(() => import('./pages/Memories')), Review: lazy(() => import('./pages/Review')), Pet: lazy(() => import('./pages/Pet')), Work: lazy(() => import('./pages/Work')), Settings: lazy(() => import('./pages/Settings')),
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
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col overflow-y-auto lg:flex" style={{ background: '#4a0f1e', color: '#f0dfcf', scrollbarColor: '#7a3344 transparent' }}>
      <Link to="/" className="block px-7 pt-8 pb-6"><span className="font-display block text-[1.65rem] leading-[1.05]" style={{ color: '#fbf3e6' }}>The Burgundy<br /><i>Journal</i></span></Link>
      <nav aria-label="Main" className="flex-1 border-t px-4 pt-4 pb-6" style={{ borderColor: '#6d2838' }}>
        {visible(s).map(n => (
          <div key={n.to}>
            <NavLink to={n.sub ? n.sub[0].to : n.to} end={n.to === '/'} className={({ isActive }) => `my-px flex items-center gap-3 rounded-sm px-3 py-[0.55rem] text-[0.95rem] transition-colors hover:bg-[#5e1b2c] ${isActive || (n.sub && pathname.startsWith(n.to)) ? 'bg-[#5e1b2c] text-[#fff7ea]' : 'text-[#e4cdbf]'}`}>
              {({ isActive }) => <><n.icon size={17} strokeWidth={1.4} color={isActive || (n.sub && pathname.startsWith(n.to)) ? '#d3b57c' : '#cba99b'} />{n.label}</>}
            </NavLink>
            {n.sub && pathname.startsWith(n.to) && <div className="mb-2 ml-[2.55rem] grid">{n.sub.map(x => <NavLink key={x.to} to={x.to} className={({ isActive }) => `py-1.5 text-[0.9rem] transition-colors hover:text-[#fff7ea] ${isActive ? 'text-[#e2c78f]' : 'text-[#dcc2b4]'}`}>{x.label}</NavLink>)}</div>}
          </div>
        ))}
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
  return (
    <>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 pb-[env(safe-area-inset-bottom)] lg:hidden" style={{ background: '#4a0f1e' }}>
        {main.map(n => <NavLink key={n.to} to={n.sub ? n.sub[0].to : n.to} end={n.to === '/'} className="flex flex-col items-center gap-1 pt-2.5 pb-2 text-[0.72rem]" style={({ isActive }) => ({ color: isActive || (n.sub && pathname.startsWith(n.to)) ? '#e8cf9b' : '#e4cdbf' })}><n.icon size={20} strokeWidth={1.4} />{short[n.to] ?? n.label}</NavLink>)}
        <button onClick={() => set(true)} className="flex flex-col items-center gap-1 pt-2.5 pb-2 text-[0.72rem]" style={{ color: '#e4cdbf' }}><Menu size={20} strokeWidth={1.4} />More</button>
      </nav>
      {open && <Sheet title="All rooms" onClose={() => set(false)}><nav aria-label="All sections" className="rows overflow-y-auto">{items.map(n => <div key={n.to} className="border-t border-line first:border-0"><Link to={n.sub ? n.sub[0].to : n.to} onClick={() => set(false)} className="flex items-center gap-4 py-3"><n.icon size={20} strokeWidth={1.4} color="var(--wine)" /><span><span className="block">{n.label}</span><span className="muted small">{n.about}</span></span></Link>{n.sub && <div className="mb-3 ml-9 flex flex-wrap gap-2">{n.sub.map(x => <Link key={x.to} to={x.to} onClick={() => set(false)} className="chip">{x.label}</Link>)}</div>}</div>)}</nav></Sheet>}
    </>
  )
}

export default function App() {
  const s = useSettings(), { toast } = useUI(), { pathname } = useLocation()
  useEffect(() => setErrorHandler(toast), [toast])
  useEffect(() => {
    const m = matchMedia('(prefers-color-scheme: dark)')
    const f = () => { document.documentElement.dataset.theme = s.theme === 'evening' || (s.theme === 'auto' && m.matches) ? 'evening' : 'ivory' }
    f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f)
  }, [s.theme])
  useEffect(() => { if (!/^\/(library\/.|vision\/.)/.test(pathname)) scrollTo(0, 0); const n = visible(s).find(x => x.to !== '/' && pathname.startsWith(x.to)); document.title = n ? `${n.label} · The Burgundy Journal` : 'The Burgundy Journal' }, [pathname]) // eslint-disable-line
  useReminders()
  const room = pathname.startsWith('/read/') || pathname.startsWith('/workout/play')
  if (!s.onboarded && pathname !== '/welcome') return <Navigate to="/welcome" replace />
  if (pathname === '/welcome') return <Suspense fallback={<Loading />}><P.Onboarding /></Suspense>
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
      <Route path="/pet/:tab?" element={<P.Pet />} />
      <Route path="/work" element={<P.Work />} />
      <Route path="/settings/:tab?" element={<P.Settings />} />
      <Route path="*" element={<div className="py-16"><h2>This page is blank</h2><p className="note mt-3">There is nothing at this address.</p><Link className="btn btn-primary mt-6" to="/">Back to Home</Link></div>} />
    </Routes></Suspense></Boundary>
  )
  return (
    <LockGate scope="all">
      {room ? body : (
        <>
          <a href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }} className="btn btn-primary fixed top-2 left-2 z-50 -translate-y-20 focus:translate-y-0">Skip to the page</a>
          <Spine /><Dock />
          <div className="lg:pl-64"><main id="main" tabIndex={-1} className="mx-auto max-w-[72rem] px-5 pt-8 pb-32 outline-none sm:px-8 lg:px-14 lg:pt-14 lg:pb-20"><div key={pathname.split('/').slice(0, 3).join('/')} className="page-enter">{body}</div></main></div>
        </>
      )}
    </LockGate>
  )
}
