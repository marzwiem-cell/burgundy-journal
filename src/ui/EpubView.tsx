import { useEffect, useRef, useState } from 'react'
import ePub, { type Book as EBook, type Rendition } from 'epubjs'
import literata from '@fontsource-variable/literata/files/literata-latin-wght-normal.woff2?url'
import literataI from '@fontsource-variable/literata/files/literata-latin-wght-italic.woff2?url'
import hanken from '@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2?url'
import { get, getSettings, put, useSettings } from '../lib/store'
import { HL, PAPER, type Toc, type ViewProps } from '../pages/Reader'

const abs = (u: string) => new URL(u, document.baseURI).href
const css = () => {
  const r = getSettings().reader, c = PAPER[r.theme] ?? PAPER.sepia, face = r.face === 'own' ? '' : `font-family: ${r.face === 'sans' ? "'BJ Sans', sans-serif" : "'BJ Read', Georgia, serif"} !important;`
  return `@font-face{font-family:'BJ Read';src:url(${abs(literata)});font-weight:200 900}@font-face{font-family:'BJ Read';font-style:italic;src:url(${abs(literataI)});font-weight:200 900}@font-face{font-family:'BJ Sans';src:url(${abs(hanken)});font-weight:100 900}
  html,body{background:${c.bg} !important;color:${c.ink} !important} body{font-size:${r.size}px !important;line-height:1.62;-webkit-text-size-adjust:none}
  body,p,li,div,span,blockquote,td,h1,h2,h3,h4{${face}} p,li,div,span,blockquote,td,h1,h2,h3,h4,h5,h6,em,i,b,strong{color:inherit !important;background-color:transparent !important} a{color:${r.theme === 'dark' ? '#d98a92' : '#681528'} !important} img,svg{max-width:100% !important;max-height:92vh !important;object-fit:contain} ::selection{background:rgb(169 132 74 / .38)}`
}
export default function EpubView({ b, data, marks, onReady, onMove, onPick, onTap, onKey, onMark, onFail }: ViewProps) {
  const r = useSettings().reader, el = useRef<HTMLDivElement>(null), rd = useRef<Rendition>(undefined), bk = useRef<EBook>(undefined), toc = useRef<(Toc & { idx: number })[]>([]), cfi = useRef(b.pos), drawn = useRef(new Map<string, string>()), hit = useRef(0), [up, setUp] = useState(false)
  useEffect(() => {
    let live = true, timer: any
    const book = ePub(data.slice(0) as any), rendition = book.renderTo(el.current!, { width: '100%', height: '100%', flow: 'paginated', spread: 'auto', minSpreadWidth: 1000, allowScriptedContent: false }); bk.current = book; rd.current = rendition
    let rtl = false, sx = 0, sy = 0, last: any
    rendition.hooks.content.register((c: any) => { const s = c.document.createElement('style'); s.id = 'bj'; s.textContent = css(); c.document.head.append(s) })
    const pct = (l: any) => (book.locations.length() ? book.locations.percentageFromCfi(l.start.cfi) : l.start.index / Math.max(1, (book.spine as any).length)) || 0
    const tell = (l: any) => { if (!live || !l?.start) return; last = l; cfi.current = l.start.cfi; const ch = [...toc.current].filter(t => t.idx <= l.start.index).pop()?.label; onMove({ loc: l.start.cfi, pct: l.atEnd ? 100 : Math.round(pct(l) * 1000) / 10, where: ch ?? `Part ${l.start.index + 1}`, info: `${Math.round((l.atEnd ? 1 : pct(l)) * 100)}% · ${l.start.displayed.page} of ${l.start.displayed.total} in this chapter`, end: l.atEnd }) }
    rendition.on('relocated', tell)
    const sel = (range: string, c: any) => { const text = c.window.getSelection()?.toString().replace(/\s+/g, ' ').trim(); if (text) onPick({ loc: range, text, where: [...toc.current].filter(t => t.idx <= (last?.start.index ?? 0)).pop()?.label ?? '' }) }
    rendition.on('selected', sel)
    const x = (e: any) => e.clientX + (e.view?.frameElement?.getBoundingClientRect().left ?? 0) - el.current!.getBoundingClientRect().left
    rendition.on('click', (e: MouseEvent) => { const w = e.view, has = w?.getSelection()?.isCollapsed === false; if (has) return; onPick(null); if ((e.target as HTMLElement)?.closest?.('a')) return; const q = x(e); setTimeout(() => { if (Date.now() - hit.current > 80) onTap(q, el.current!.clientWidth, rtl) }, 20) })
    rendition.on('touchstart', (e: TouchEvent) => { sx = e.changedTouches[0].screenX; sy = e.changedTouches[0].screenY })
    rendition.on('touchend', (e: TouchEvent) => { const t = e.changedTouches[0], dx = t.screenX - sx, dy = t.screenY - sy; if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(dy) && e.view?.getSelection()?.isCollapsed !== false) onTap(dx < 0 ? 1 : 0, 1, rtl) })
    rendition.on('keydown', (e: KeyboardEvent) => { if (['ArrowRight', 'ArrowLeft', 'PageDown', 'PageUp', ' '].includes(e.key)) { e.preventDefault(); onKey(e.key) } })
    const turn = (d: number, f: () => Promise<any>) => { onPick(null); void f().then(() => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) el.current?.animate([{ opacity: 0.15, transform: `translateX(${d * 34}px)` }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.16,1,.3,1)' }) }).catch(() => {}) }
    void (async () => {
      const wait = <T,>(p: Promise<T>) => Promise.race([p, new Promise<never>((_, no) => { timer = setTimeout(() => no(new Error('slow')), 30000) })])
      await wait(book.ready); clearTimeout(timer); if (!live) return
      rtl = (book as any).package?.metadata?.direction === 'rtl'
      const nav = await book.loaded.navigation, walk = (l: any[], depth: number) => { for (const t of l) { const s: any = book.spine.get(t.href.split('#')[0]) ?? book.spine.get(decodeURI(t.href.split('#')[0])); toc.current.push({ label: t.label.trim(), loc: t.href, depth, idx: s?.index ?? -1 }); if (t.subitems?.length) walk(t.subitems, depth + 1) } }
      toc.current = []; walk(nav.toc, 0); toc.current = toc.current.filter(t => t.idx >= 0)
      await wait(rendition.display(b.pos || undefined).catch(() => rendition.display())); clearTimeout(timer); if (!live) return
      setUp(true)
      onReady({ next: () => turn(1, () => rendition.next()), prev: () => turn(-1, () => rendition.prev()), go: l => { onPick(null); void rendition.display(l).catch(() => {}) }, seek: q => { onPick(null); if (book.locations.length()) void rendition.display(book.locations.cfiFromPercentage(Math.min(0.999, q / 100))); else void rendition.display(Math.min((book.spine as any).length - 1, Math.floor((q / 100) * (book.spine as any).length)) as any) } }, toc.current)
      const saved = get('locs', b.id)?.d
      // Page positions are worked out once per book, then remembered.
      if (saved) book.locations.load(saved); else { await book.locations.generate(1200); if (live) put('locs', { id: b.id, d: book.locations.save() }) }
      if (live) tell(rendition.currentLocation())
    })().catch(() => { if (live) onFail('This EPUB could not be opened. It may be damaged, or protected by the shop it came from.') })
    const o = new ResizeObserver(() => { const w = el.current?.clientWidth, h = el.current?.clientHeight; if (live && w && h && (rendition as any).manager) try { rendition.resize(w, h) } catch { /* not laid out yet */ } }); o.observe(el.current!)
    return () => { live = false; clearTimeout(timer); o.disconnect(); drawn.current.clear(); try { book.destroy() } catch { /* already closed */ } }
  }, [data]) // eslint-disable-line
  useEffect(() => { if (!up) return; const x = rd.current!, at = cfi.current; for (const c of x.getContents() as any) { const s = c.document.getElementById('bj'); if (s) s.textContent = css() } const t = setTimeout(() => { if (at) void x.display(at).catch(() => {}) }, 120); return () => clearTimeout(t) }, [r.size, r.face, r.theme, up])
  useEffect(() => { if (!up) return; const x = rd.current!, want = new Map(marks.filter(m => m.kind === 'highlight' && m.loc?.startsWith('epubcfi')).map(m => [m.loc!, m])); for (const [l, k] of drawn.current) if (want.get(l)?.color !== k) { x.annotations.remove(l, 'highlight'); drawn.current.delete(l) } for (const [l, m] of want) if (!drawn.current.has(l)) { try { x.annotations.add('highlight', l, {}, () => { hit.current = Date.now(); onMark(m.id) }, 'bj-hl', { fill: HL[m.color ?? 'gold'], 'fill-opacity': '0.4' }); drawn.current.set(l, m.color as string) } catch { /* place no longer exists */ } } }, [marks, up]) // eslint-disable-line
  return <div className="h-full" style={{ padding: `18px ${r.margin}%` }}><div ref={el} data-epub className="h-full" /></div>
}
