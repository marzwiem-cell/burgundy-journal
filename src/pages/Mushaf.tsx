import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import url from '../assets/quran/qalun.json?url'
import { useToday } from '../lib/day'
import { put, setSettings, useSettings } from '../lib/store'
import { Button, Empty, ExtLink, Field, IconBtn, Loading, Meter, Select, useUI } from '../ui/kit'

interface Book { names: [string, string][]; surahs: number[]; juz: number[]; pages: string[] }
let book: Book | undefined
const PAGES = 604, last = (starts: number[], p: number) => starts.reduce((a, x, i) => (x <= p ? i : a), 0)
/** The Qur'an, one printed page of the Madinah mushaf at a time, in the reading of Qalun. */
export default function Mushaf() {
  const s = useSettings().spirit, { day } = useToday(), go = useNavigate(), { toast } = useUI(), [b, setB] = useState(book), [bad, setBad] = useState(false), [n, setN] = useState(0), top = useRef<HTMLDivElement>(null), x0 = useRef<[number, number] | null>(null)
  useEffect(() => { if (book) return; let on = true; setBad(false); Promise.all([fetch(url).then(r => { if (!r.ok) throw 0; return r.json() }), document.fonts.load('28px Qalun', 'بِسْمِ')]).then(([j]) => { book = j; if (on) setB(j) }, () => on && setBad(true)); return () => { on = false } }, [n])
  if (bad) return <Empty title="The Qur’an could not be opened" action={<Button onClick={() => setN(n + 1)}>Try again</Button>}>Connect to the internet once, and it will stay on this device after that.</Empty>
  if (!b) return <Loading what="Opening the Qur’an" />
  const p = Math.min(PAGES, Math.max(1, Math.round(+s.qPage) || 1)), su = last(b.surahs, p), jz = last(b.juz, p), size = Math.min(48, Math.max(20, s.qSize))
  const to = (x: number) => { if (x < 1 || x > PAGES) return; setSettings({ spirit: { qPage: x } }); setTimeout(() => { const e = top.current; if (e && e.getBoundingClientRect().top < 0) scrollTo(0, e.getBoundingClientRect().top + scrollY - 16) }, 30) }
  const nav = <div className="flex items-center justify-between gap-3"><Button v="quiet" sm disabled={p === PAGES} onClick={() => to(p + 1)}><ChevronLeft size={16} />Next page</Button><span className="muted" aria-live="polite">Page {p}</span><Button v="quiet" sm disabled={p === 1} onClick={() => to(p - 1)}>Previous<ChevronRight size={16} /></Button></div>
  return <div className="mx-auto max-w-3xl"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2>{b.names[su][1]}</h2><p className="muted small mt-1">Juz {jz + 1}</p></div><div className="flex items-center gap-1"><IconBtn label="Smaller text" onClick={() => setSettings({ spirit: { qSize: Math.max(20, size - 2) } })}><span className="text-sm">A</span></IconBtn><IconBtn label="Larger text" onClick={() => setSettings({ spirit: { qSize: Math.min(48, size + 2) } })}><span className="text-xl">A</span></IconBtn><Button v="text" onClick={() => go('/spiritual/quran')}>Close</Button></div></div>
    <div className="mt-4 grid grid-cols-[1.6fr_1fr_1fr] gap-3"><Field label="Surah"><Select value={String(su)} onChange={v => to(b.surahs[+v])} options={b.names.map((x, i) => [String(i), `${i + 1}. ${x[1]}`] as [string, string])} /></Field><Field label="Juz"><Select value={String(jz)} onChange={v => to(b.juz[+v])} options={b.juz.map((_, i) => [String(i), String(i + 1)] as [string, string])} /></Field><Field label="Page"><input className="input" type="number" min={1} max={PAGES} key={p} defaultValue={p} onBlur={e => { const v = Math.round(+e.target.value); if (v && v !== p) to(Math.min(PAGES, Math.max(1, v))) }} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }} /></Field></div>
    <div ref={top} className="mt-5">{nav}</div>
    <article className="mushaf" lang="ar" dir="rtl" style={{ fontSize: size }} onTouchStart={e => { x0.current = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null }} onTouchEnd={e => { const a = x0.current, t = e.changedTouches[0]; x0.current = null; if (!a) return; const dx = t.clientX - a[0]; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(t.clientY - a[1])) to(p + (dx > 0 ? 1 : -1)) }}>{b.pages[p - 1].split('\n').map((l, i) => (l[0] === '#' ? <h2 key={i}>سورة {b.names[+l.slice(1) - 1][0]}</h2> : '*~'.includes(l[0]) ? <p key={i} className="bas">{l.slice(2)}</p> : <p key={i}>{l}</p>))}</article>
    {nav}<div className="mt-6"><Meter value={p} max={PAGES} label="Place in the Qur’an" /></div>
    <div className="mt-5 flex flex-wrap items-center gap-4"><Button onClick={() => { put('quran', { date: day, page: p, place: b.names[su][1] }); toast(`Kept. You are at page ${p}.`) }}>I read to here</Button><p className="muted small">On a phone, swipe to the right for the next page, as in a printed mushaf.</p></div>
    <p className="muted small mt-8">Text and lettering: King Fahd Glorious Qur’an Printing Complex, reading of Qalun, 604 pages as in the Madinah mushaf. Page data from <ExtLink href="https://github.com/quran-ws/quran-text">quran-text by quran-ws</ExtLink>, CC BY 4.0, arranged by page with every word and sign unchanged.</p></div>
}
