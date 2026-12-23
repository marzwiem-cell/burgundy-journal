import { useEffect, useRef, useState } from 'react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { openPdf, pdfjs } from '../lib/pdf'
import { useSettings } from '../lib/store'
import { HL, type Api, type Toc, type ViewProps } from '../pages/Reader'

/** One PDF page at a time, with selectable text and highlights drawn on top. */
export default function PdfView({ b, data, marks, onReady, onMove, onPick, onTap, onMark, onFail }: ViewProps) {
  const r = useSettings().reader, box = useRef<HTMLDivElement>(null), sheet = useRef<HTMLDivElement>(null), text = useRef<HTMLDivElement>(null), holder = useRef<HTMLDivElement>(null)
  const [doc, setDoc] = useState<PDFDocumentProxy>(), [p, setP] = useState(Math.max(1, +(b.pos ?? 1) || 1)), [toc, setToc] = useState<(Toc & { page: number })[]>([]), [size, setSize] = useState<[number, number]>(), [dim, setDim] = useState<[number, number]>([0, 0]), dir = useRef(0), total = doc?.numPages ?? 0
  const to = (d: number, f: (v: number) => number) => { dir.current = d; setP(f) }
  const api = (n: number): Api => ({ next: () => to(1, v => Math.min(n, v + 1)), prev: () => to(-1, v => Math.max(1, v - 1)), go: l => to(0, () => Math.max(1, Math.min(n, +l || 1))), seek: q => to(0, () => Math.max(1, Math.round((q / 100) * n))) })
  useEffect(() => {
    let live = true, close = () => {}
    openPdf(data.slice(0)).then(async x => {
      if (!live) return x.close(); close = x.close; setDoc(x.doc); setP(v => Math.min(v, x.doc.numPages))
      onReady(api(x.doc.numPages), [])
    }).catch(() => onFail('This PDF could not be opened. It may be damaged or protected with a password.'))
    return () => { live = false; close() }
  }, [data]) // eslint-disable-line
  useEffect(() => { if (!doc) return; let live = true; void (async () => {
    const out: (Toc & { page: number })[] = [], walk = async (l: any[], depth: number) => { for (const o of l) { if (out.length >= 400) return; try { const d = typeof o.dest === 'string' ? await doc.getDestination(o.dest) : o.dest; if (d) { const n = typeof d[0] === 'number' ? d[0] + 1 : (await doc.getPageIndex(d[0])) + 1; out.push({ label: o.title.trim(), loc: String(n), page: n, depth }) } } catch { /* a broken entry is skipped */ } if (o.items?.length) await walk(o.items, depth + 1) } }
    await walk((await doc.getOutline().catch(() => null)) ?? [], 0); if (live && out.length) setToc(out)
  })(); return () => { live = false } }, [doc])
  useEffect(() => { if (doc && toc.length) onReady(api(doc.numPages), toc) }, [toc]) // eslint-disable-line
  useEffect(() => { const o = new ResizeObserver(([e]) => setSize([e.contentRect.width, e.contentRect.height])); o.observe(box.current!); return () => o.disconnect() }, [])

  useEffect(() => {
    if (!doc || !size) return
    let live = true, job: any, layer: any
    void (async () => {
      const page = await doc.getPage(p); if (!live) return
      const v1 = page.getViewport({ scale: 1 }), w = size[0] * (1 - r.margin / 50), h = size[1] - 24, fit = size[0] < 700 ? w / v1.width : Math.min(w / v1.width, h / v1.height), scale = fit * (r.size / 19), v = page.getViewport({ scale })
      const dpr = Math.min(window.devicePixelRatio || 1, Math.sqrt(16e6 / (v.width * v.height))), cv = document.createElement('canvas')
      cv.width = Math.floor(v.width * dpr); cv.height = Math.floor(v.height * dpr); cv.style.cssText = 'width:100%;height:100%;display:block'
      job = page.render({ canvas: cv, viewport: v, transform: [dpr, 0, 0, dpr, 0, 0] })
      await job.promise; if (!live) return
      holder.current!.replaceChildren(cv); setDim([v.width, v.height]); box.current!.scrollTop = 0; onPick(null)
      const t = text.current!; t.replaceChildren(); t.style.setProperty('--total-scale-factor', String(scale))
      layer = new pdfjs.TextLayer({ textContentSource: await page.getTextContent(), container: t, viewport: v }); await layer.render()
      if (dir.current && !matchMedia('(prefers-reduced-motion: reduce)').matches) sheet.current?.animate([{ opacity: 0.15, transform: `translateX(${dir.current * 34}px)` }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.16,1,.3,1)' })
    })().catch(e => { if (live && e?.name !== 'RenderingCancelledException' && e?.name !== 'AbortException') onFail('This page could not be drawn. The file may be damaged.') })
    return () => { live = false; job?.cancel(); layer?.cancel?.() }
  }, [doc, p, size, r.margin, r.size]) // eslint-disable-line
  const chapter = [...toc].filter(t => t.page <= p).pop()?.label
  useEffect(() => { if (doc) onMove({ loc: String(p), pct: total > 1 ? Math.round((p / total) * 1000) / 10 : 100, where: `Page ${p}`, info: [`of ${total}`, chapter].filter(Boolean).join(' · '), page: p, end: p === total }) }, [doc, p, chapter]) // eslint-disable-line

  useEffect(() => {
    let t: any
    const f = () => { clearTimeout(t); t = setTimeout(() => {
      const s = getSelection(), base = text.current
      if (!s || s.isCollapsed || !base || !base.contains(s.anchorNode) || !s.toString().trim()) return onPick(null)
      const q = base.getBoundingClientRect(), rects = [...s.getRangeAt(0).getClientRects()].filter(x => x.width > 1 && x.height > 1 && x.height < q.height / 3).map(x => [(x.left - q.left) / q.width, (x.top - q.top) / q.height, x.width / q.width, x.height / q.height].map(n => +n.toFixed(5)))
      const uniq = rects.filter((a, i) => !rects.some((o, j) => j < i && Math.abs(o[0] - a[0]) < 0.002 && Math.abs(o[1] - a[1]) < 0.004))
      onPick({ loc: String(p), where: `Page ${p}`, text: s.toString().replace(/-\n/g, '').replace(/\s+/g, ' ').trim(), rects: uniq })
    }, 260) }
    document.addEventListener('selectionchange', f); return () => { document.removeEventListener('selectionchange', f); clearTimeout(t) }
  }, [p]) // eslint-disable-line
  const down = useRef<[number, number, number]>([0, 0, 0]), dark = r.theme === 'dark'
  return <div ref={box} data-pdf-page={p} className="h-full overflow-auto" style={{ touchAction: 'pan-x pan-y pinch-zoom' }} onPointerDown={e => { down.current = [e.clientX, e.clientY, Date.now()] }}
    onTouchEnd={e => { const t = e.changedTouches[0], dx = t.clientX - down.current[0], dy = t.clientY - down.current[1]; if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(dy) && getSelection()?.isCollapsed !== false && box.current!.scrollWidth <= box.current!.clientWidth + 4 && Date.now() - down.current[2] < 700) onTap(dx < 0 ? 1 : 0, 1) }}
    onClick={e => { if (Math.hypot(e.clientX - down.current[0], e.clientY - down.current[1]) > 8 || getSelection()?.isCollapsed === false) return; const q = sheet.current!.getBoundingClientRect(), hit = marks.find(m => m.kind === 'highlight' && m.loc === String(p) && m.rects?.some(([x, y, w, h]) => { const a = (e.clientX - q.left) / q.width, c = (e.clientY - q.top) / q.height; return a >= x && a <= x + w && c >= y && c <= y + h })); if (hit) return onMark(hit.id); const o = box.current!.getBoundingClientRect(); onTap(e.clientX - o.left, o.width) }}>
    <div className="flex min-h-full w-fit min-w-full items-center justify-center py-3"><div ref={sheet} className="relative flex-none" style={{ width: dim[0], height: dim[1], background: dark ? '#1b1412' : '#fff', boxShadow: dark ? 'none' : '0 2px 22px rgb(60 30 15 / .14)' }}>
      <div ref={holder} className="absolute inset-0" style={{ filter: dark ? 'invert(.88) hue-rotate(180deg) sepia(.18)' : r.theme === 'sepia' ? 'sepia(.28) brightness(.965)' : undefined }} />
      {marks.filter(m => m.kind === 'highlight' && m.loc === String(p)).flatMap(m => m.rects?.map((x, i) => <span key={m.id + i} data-hl={m.id} className="pointer-events-none absolute" style={{ left: `${x[0] * 100}%`, top: `${x[1] * 100}%`, width: `${x[2] * 100}%`, height: `${x[3] * 100}%`, background: HL[m.color ?? 'gold'], opacity: dark ? 0.3 : 0.45, mixBlendMode: dark ? 'normal' : 'multiply' }} />))}
      <div ref={text} className="pdf-text" /></div></div><span className="sr-only">Page {p} of {total}</span></div>
}
