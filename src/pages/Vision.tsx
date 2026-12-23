import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowDownToLine, ArrowUpToLine, Copy, Download, Expand, ImagePlus, Plus, Quote, RotateCw, Sparkles, Trash2, Type, X } from 'lucide-react'
import { all, del, delFile, download, put, useColl, useRec, useSettings, type Rec } from '../lib/store'
import { fundBalance, money, type Fund } from '../lib/money'
import { fmt, relDay } from '../lib/time'
import { Button, Chips, cx, Empty, ExtLink, Field, IconBtn, Input, Meter, PageHead, RecForm, Section, Select, Sheet, useBlobUrl, useUI, type F } from '../ui/kit'
import { ImagePicker, type Picked } from '../ui/ImageSearch'
import { DECO, Deco } from '../ui/Deco'
import { COVERS } from '../ui/Cover'

export const THEMES = ['Health and wellness', 'Personal growth', 'Career', 'Financial goals', 'Travel', 'Home', 'Relationships', 'Lifestyle', 'Spirituality']
const SHAPE: Record<string, [number, number]> = { landscape: [1200, 800], portrait: [900, 1200], square: [1000, 1000] }
const PAL = ['#681528', '#430c1a', '#b98482', '#e3c9c0', '#a9844a', '#d3b57c', '#eee4d3', '#fdfaf3', '#8c7565', '#2d1b16']
const BGS = ['#f8f2e7', '#eee4d3', '#e6d2c9', '#d9c3a5', '#b98482', '#681528', '#3a1a16', 'velvet', 'tiles', 'roses', 'lilies']
export interface Item extends Rec { board: string; type: 'image' | 'text' | 'quote' | 'deco'; x: number; y: number; w: number; h: number; z: number; rot?: number; file?: string; fit?: string; frame?: string; text?: string; caption?: string; color?: string; bg?: string; fs?: number; deco?: string; cat?: string; link?: string; date?: string; credit?: string; page?: string }
const bgOf = (b: string): React.CSSProperties => (COVERS[b] ? { backgroundImage: `url(${COVERS[b]})`, backgroundSize: 'cover', backgroundPosition: 'center' } : { background: b || BGS[0] })

export default function Vision() { const { id } = useParams(), b = useRec('boards', id); return id && b ? <Board key={id} b={b} /> : <Boards missing={!!id && !b} /> }
const BF: F[] = [{ k: 'name', label: 'Name', req: true, ph: 'A year of small beautiful things' }, { k: 'theme', label: 'Theme', t: 'chips', opts: THEMES }, { k: 'shape', label: 'Shape', t: 'chips', opts: [['landscape', 'Wide'], ['portrait', 'Tall'], ['square', 'Square']] }, { k: 'date', label: 'Looking toward', t: 'date' }]
function Boards({ missing }: { missing: boolean }) {
  const l = useColl('boards'), its = useColl<Item>('vitems'), go = useNavigate(), [f, set] = useState(false), [t, setT] = useState(''), used = THEMES.filter(x => l.some(b => b.theme === x)), show = l.filter(b => !t || b.theme === t)
  return <><PageHead title="Vision Board" sub="Pictures and words for what you are hoping for. Make one for a year, a trip, or a corner of the living room."><Button onClick={() => set(true)}><Plus size={16} />New board</Button></PageHead>
    {missing && <p className="mb-6 text-wine">That board is no longer here.</p>}{used.length > 1 && <div className="mb-7"><Chips label="Theme" value={t} onChange={setT} options={used} /></div>}
    {l.length ? <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2">{show.map(b => { const n = its.filter(i => i.board === b.id).length; return <li key={b.id}><button className="group block w-full text-left" onClick={() => go(`/vision/${b.id}`)}><span className="grid h-56 place-items-center overflow-hidden rounded-2xl bg-beige p-5 transition-colors group-hover:bg-line"><Mini b={b} /></span><span className="font-display mt-3 block text-2xl group-hover:text-wine">{b.name}</span><span className="muted small">{[b.theme, `${n} ${n === 1 ? 'piece' : 'pieces'}`, b.date && fmt(b.date)].filter(Boolean).join(', ')}</span></button></li> })}</ul> : <Empty title="An empty wall, full of possibility" action={<Button onClick={() => set(true)}>Make the first board</Button>}>Begin with one picture that makes you feel something. The rest follows.</Empty>}
    {f && <RecForm title="New board" fields={BF} value={{ shape: innerWidth < 640 ? 'portrait' : 'landscape', theme: '' }} onClose={() => set(false)} saveLabel="Create" onSave={v => { const b = put('boards', { ...v, shape: v.shape || 'landscape', bg: BGS[0] }); go(`/vision/${b.id}`) }} />}</>
}
function Mini({ b }: { b: Rec }) { const [W, H] = SHAPE[b.shape] ?? SHAPE.landscape, k = Math.min(184 / H, 330 / W); return <span className="relative block overflow-hidden shadow-md" style={{ width: W * k, height: H * k }}><span className="absolute top-0 left-0 block origin-top-left" style={{ width: W, height: H, transform: `scale(${k})`, ...bgOf(b.bg) }}>{all<Item>('vitems').filter(i => i.board === b.id).sort((x, y) => x.z - y.z).map(i => <Piece key={i.id} i={i} />)}</span></span> }

/** One piece as it appears on the board, in board units. */
function Piece({ i, children, ...p }: { i: Item; children?: ReactNode } & Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>) {
  const u = useBlobUrl(i.file), cap = i.caption && i.type === 'image'
  return <div {...p} className={cx('absolute', p.className)} style={{ left: i.x, top: i.y, width: i.w, height: i.h, transform: i.rot ? `rotate(${i.rot}deg)` : undefined, ...p.style }}>
    {i.type === 'image' && <div className="flex h-full w-full flex-col" style={i.frame === 'print' ? { background: '#fdfaf3', padding: '14px 14px ' + (cap ? 8 : 14) + 'px', boxShadow: '0 6px 18px rgb(50 20 15 / .22)' } : undefined}>{u ? <img src={u} alt={i.caption || 'Picture on the board'} draggable={false} className="min-h-0 w-full flex-1" style={{ objectFit: (i.fit as any) || 'cover', borderRadius: i.frame === 'arch' ? '999px 999px 0 0' : i.frame === 'round' ? '50%' : 0 }} /> : <div className="flex-1 bg-beige" />}{cap && <p className="flex-none text-center" style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 24, lineHeight: 1.2, padding: '10px 4px 4px', color: i.frame === 'print' ? '#2d1b16' : i.color || '#2d1b16' }}>{i.caption}</p>}</div>}
    {(i.type === 'text' || i.type === 'quote') && <div className="flex h-full w-full items-center justify-center text-center whitespace-pre-wrap" style={{ background: i.bg || 'transparent', color: i.color || '#681528', fontSize: i.fs ?? 48, lineHeight: 1.18, padding: i.bg ? 18 : 4, fontFamily: i.type === 'quote' || i.fit !== 'sans' ? 'var(--font-display)' : 'var(--font-sans)', fontStyle: i.type === 'quote' ? 'italic' : undefined }}><span>{i.type === 'quote' ? `“${i.text}”` : i.text}{i.type === 'quote' && i.caption && <span className="block" style={{ fontStyle: 'normal', fontFamily: 'var(--font-sans)', fontSize: '0.42em', marginTop: '0.7em' }}>{i.caption}</span>}</span></div>}
    {i.type === 'deco' && <Deco name={i.deco!} color={i.color || '#a9844a'} />}{children}</div>
}
export function linkInfo(link?: string) {
  if (!link) return
  const [k, id] = link.split(':')
  if (k === 'fund') { const f = all<Fund>('funds').find(x => x.id === id); if (f) { const b = fundBalance(id); return { label: f.kind === 'goal' ? 'Financial goal' : 'Savings fund', name: f.name, value: b, max: f.target, text: f.target ? `${money(b)} of ${money(f.target)}` : money(b), to: '/finances/savings' } } }
  if (k === 'habit') { const r = all('routines').find(x => x.id === id); if (r) { const n = all('days').filter(d => d.done?.['r-' + id]).length; return { label: 'Habit', name: r.title, text: n ? `kept on ${n} ${n === 1 ? 'day' : 'days'}` : 'not started yet', to: '/schedule/routines' } } }
  if (k === 'mile') { const e = all('events').find(x => x.id === id); if (e) return { label: 'Milestone', name: e.title, text: `${fmt(e.date)}, ${relDay(e.date).toLowerCase()}`, to: '/dates' } }
}

function Board({ b }: { b: Rec }) {
  const its = useColl<Item>('vitems').filter(i => i.board === b.id).sort((x, y) => x.z - y.z), go = useNavigate(), { toast, ask } = useUI(), [W, H] = SHAPE[b.shape] ?? SHAPE.landscape
  const [sel, setSel] = useState<string>(), [pic, setPic] = useState(''), [full, setFull] = useState(false), [cfg, setCfg] = useState(false), [dec, setDec] = useState(false), [busy, setBusy] = useState(false), [draft, setDraft] = useState<Partial<Item> & { id?: string }>({}), wrap = useRef<HTMLDivElement>(null), board = useRef<HTMLDivElement>(null), [k, setK] = useState(0.5), cur = its.find(i => i.id === sel)
  useColl('funds'); useColl('moves'); useColl('routines'); useColl('events')
  useLayoutEffect(() => { const f = () => { if (wrap.current) setK(wrap.current.clientWidth / W) }; f(); const o = new ResizeObserver(f); if (wrap.current) o.observe(wrap.current); return () => o.disconnect() }, [W, full])
  const top = () => Math.max(0, ...its.map(i => i.z)) + 1
  const add = (x: Partial<Item>) => { const n = its.length % 6, i = put<Item>('vitems', { board: b.id, w: 300, h: 220, z: top(), ...x, x: Math.max(0, (W - (x.w ?? 300)) / 2 + n * 28 - 70), y: Math.max(0, (H - (x.h ?? 220)) / 2 + n * 24 - 60) } as Item); setSel(i.id) }
  const addPic = (p: Picked) => { const m = Math.min(1, 380 / Math.max(p.w, p.h)); if (pic === 'swap' && cur) put('vitems', { ...cur, file: p.file, credit: p.credit, page: p.page }); else add({ type: 'image', file: p.file, w: Math.round(p.w * m), h: Math.round(p.h * m), credit: p.credit, page: p.page }) }
  const up = (p: Partial<Item>) => cur && put('vitems', { ...all('vitems').find(i => i.id === cur.id), ...p, id: cur.id })
  const clear = (i: Item) => { del('vitems', i.id); if (i.file && !all('images').some(x => x.file === i.file) && !all('vitems').some(v => v.file === i.file)) delFile(i.file) }
  const remove = () => { if (!cur) return; const c = cur; del('vitems', c.id); setSel(undefined); toast('Removed from the board.', () => put('vitems', c)) }

  const drag = (e: React.PointerEvent, i: Item, mode: 'move' | 'size') => {
    if (e.button) return
    e.stopPropagation()
    // On touch screens the first tap selects, so the page can still be scrolled over the board.
    if (sel !== i.id) { setSel(i.id); if (e.pointerType !== 'mouse') return }
    e.preventDefault()
    const el = e.currentTarget as HTMLElement, x0 = e.clientX, y0 = e.clientY, ratio = i.w / i.h; let d: any = {}
    el.setPointerCapture(e.pointerId)
    const mv = (m: PointerEvent) => {
      const dx = (m.clientX - x0) / k, dy = (m.clientY - y0) / k
      if (mode === 'move') d = { x: Math.round(Math.max(40 - i.w, Math.min(W - 40, i.x + dx))), y: Math.round(Math.max(40 - i.h, Math.min(H - 40, i.y + dy))) }
      else { const w = Math.round(Math.max(40, Math.min(W * 1.2, i.w + dx))); d = { w, h: Math.round(i.type === 'image' || (i.type === 'deco' && !['line', 'tape', 'arch'].includes(i.deco!)) ? w / ratio : Math.max(24, i.h + dy)) } }
      setDraft({ id: i.id, ...d })
    }
    const end = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end); if (Object.keys(d).length) put('vitems', { ...all('vitems').find(x => x.id === i.id), ...d, id: i.id }); setDraft({}) }
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end)
  }
  const key = (e: React.KeyboardEvent, i: Item) => {
    const s = e.shiftKey ? 40 : 8, m: Record<string, Partial<Item>> = { ArrowLeft: { x: i.x - s }, ArrowRight: { x: i.x + s }, ArrowUp: { y: i.y - s }, ArrowDown: { y: i.y + s } }
    if (m[e.key]) { e.preventDefault(); put('vitems', { ...i, ...m[e.key] }) } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove() } else if (e.key === 'Escape') setSel(undefined)
  }
  const save = async () => {
    setSel(undefined); setBusy(true)
    try {
      await new Promise(r => setTimeout(r, 80)); await document.fonts.ready
      const { toBlob } = await import('html-to-image'), o = { width: W, height: H, pixelRatio: 2, style: { transform: 'none' }, cacheBust: false }
      // Safari can leave pictures out of the first pass, so it is drawn twice.
      if (/^((?!chrome|android).)*safari/i.test(navigator.userAgent)) await toBlob(board.current!, o)
      const x = await toBlob(board.current!, o)
      if (!x) throw new Error(); download(x, `${b.name.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.png`); toast('Saved as a picture.')
    } catch { toast('The board could not be turned into a picture. Removing a very large photo may help.') }
    setBusy(false)
  }
  const canvas = <div ref={wrap} className="w-full overflow-hidden" style={{ height: H * k }}><div ref={board} data-board className="relative origin-top-left overflow-hidden" style={{ width: W, height: H, transform: `scale(${k})`, ...bgOf(b.bg) }} onPointerDown={() => setSel(undefined)}>
    {its.map(o => { const i = draft.id === o.id ? ({ ...o, ...draft } as Item) : o, on = sel === o.id; return <Piece key={o.id} i={i} role="button" tabIndex={0} aria-label={`${o.type === 'deco' ? o.deco : o.text || o.caption || 'Picture'}${on ? ', selected' : ''}`} aria-pressed={on} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setSel(o.id) }} onKeyDown={e => key(e, o)} onPointerDown={e => drag(e, o, 'move')} className="cursor-grab outline-none active:cursor-grabbing" style={{ touchAction: on ? 'none' : undefined, zIndex: on ? 999 : undefined }}>
      {on && <><span className="pointer-events-none absolute" style={{ inset: -4, border: `${2 / k}px solid #a9844a` }} /><span role="presentation" data-resize onPointerDown={e => drag(e, o, 'size')} className="absolute cursor-nwse-resize rounded-full" style={{ width: 30 / k, height: 30 / k, right: -15 / k, bottom: -15 / k, background: '#681528', border: `${2 / k}px solid #fdfaf3`, touchAction: 'none' }} /></>}</Piece> })}</div></div>
  const linked = its.filter(i => i.link || i.date || i.cat)
  return <><PageHead title={b.name} sub={[b.theme, b.date && `Looking toward ${fmt(b.date)}`].filter(Boolean).join('. ') || undefined}><Button v="quiet" onClick={() => go('/vision')}>All boards</Button><Button v="quiet" onClick={() => setCfg(true)}>Board details</Button></PageHead>
    <div className="mb-4 flex flex-wrap gap-2"><Button sm onClick={() => setPic('add')}><ImagePlus size={16} />Picture</Button><Button sm v="quiet" onClick={() => add({ type: 'text', text: 'Your words', w: 420, h: 110, fs: 56 })}><Type size={16} />Words</Button><Button sm v="quiet" onClick={() => add({ type: 'quote', text: 'A line you love', w: 520, h: 200, fs: 44 })}><Quote size={16} />Quote</Button><Button sm v="quiet" aria-expanded={dec} onClick={() => setDec(!dec)}><Sparkles size={16} />Ornament</Button><span className="flex-1" /><Button sm v="quiet" onClick={() => { setSel(undefined); setFull(true) }}><Expand size={16} />Full screen</Button><Button sm v="quiet" disabled={busy} onClick={save}><Download size={16} />{busy ? 'Preparing' : 'Save as picture'}</Button></div>
    {dec && <div className="mb-4 flex flex-wrap gap-2">{DECO.map(([d, l]) => <button key={d} className="chip !px-2.5" onClick={() => add({ type: 'deco', deco: d, w: d === 'line' || d === 'tape' ? 280 : 130, h: d === 'line' ? 40 : d === 'tape' ? 90 : 130, color: d === 'arch' || d === 'circle' || d === 'tape' ? '#e3c9c0' : '#a9844a' })}><span className="mx-auto block h-7 w-7"><Deco name={d} color="var(--gold)" /></span>{l}</button>)}</div>}
    <div className="shadow-[var(--shadow)]">{!full && canvas}</div>{!its.length && <p className="muted mt-4">The board is empty. Add a picture or some words to begin.</p>}
    {cur ? <Panel i={cur} up={up} onSwap={() => setPic('swap')} onRemove={remove} onFront={() => up({ z: top() })} onBack={() => up({ z: Math.min(...its.map(i => i.z)) - 1 })} onCopy={() => { const { id: _, ...c } = cur, n = put<Item>('vitems', { ...c, x: c.x + 30, y: c.y + 30, z: top() }); setSel(n.id) }} /> : its.length > 0 && <p className="muted small mt-3">Select a piece to move, resize or edit it. With a keyboard, use Tab, the arrow keys and Delete.</p>}
    {linked.length > 0 && <Section title="What this board is working toward"><ul className="rows border-y border-line">{linked.map(i => { const l = linkInfo(i.link); return <li key={i.id} className="row !items-start"><button className="w-28 flex-none overflow-hidden rounded-2xl bg-beige p-2 text-left text-sm hover:bg-line" onClick={() => { setSel(i.id); wrap.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }) }}>{i.type === 'image' ? i.caption || 'Picture' : i.type === 'deco' ? 'Ornament' : (i.text ?? '').slice(0, 40)}</button><div className="flex-1">{l && <><button className="link text-left" onClick={() => go(l.to)}>{l.name}</button><p className="muted small">{l.label}, {l.text}</p>{l.max ? <div className="mt-2 max-w-sm"><Meter value={l.value!} max={l.max} label={l.name} /></div> : null}</>}{(i.date || i.cat) && <p className={cx(l && 'mt-1', 'small')}>{[i.cat, i.date && `by ${fmt(i.date)}, ${relDay(i.date).toLowerCase()}`].filter(Boolean).join(', ')}</p>}</div></li> })}</ul></Section>}
    {pic && <ImagePicker onPick={addPic} onClose={() => setPic('')} />}
    {cfg && <Sheet title="Board details" onClose={() => setCfg(false)}><div className="grid gap-5"><Field label="Name"><Input value={b.name} onText={v => put('boards', { ...b, name: v })} /></Field><div className="field"><span>Theme</span><Chips label="Theme" value={b.theme ?? ''} onChange={v => put('boards', { ...b, theme: v })} options={THEMES} /></div><div className="field"><span>Shape</span><Chips label="Shape" value={b.shape} onChange={v => v && put('boards', { ...b, shape: v })} options={[['landscape', 'Wide'], ['portrait', 'Tall'], ['square', 'Square']]} /></div><div className="field"><span>Background</span><div className="flex flex-wrap gap-2">{BGS.map(c => <button key={c} aria-label={COVERS[c] ? c : `Colour ${c}`} aria-pressed={b.bg === c} onClick={() => put('boards', { ...b, bg: c })} className={cx('h-11 w-11 rounded-2xl border border-line', b.bg === c && 'outline-2 outline-offset-2 outline-gold')} style={bgOf(c)} />)}<input type="color" aria-label="Another colour" value={COVERS[b.bg] ? '#f8f2e7' : b.bg || '#f8f2e7'} onChange={e => put('boards', { ...b, bg: e.target.value })} className="h-11 w-11" /></div></div><Field label="Looking toward"><Input type="date" value={b.date ?? ''} onText={v => put('boards', { ...b, date: v })} /></Field></div>
      <div className="mt-7 flex justify-between"><Button v="text" onClick={async () => { if (await ask({ title: `Delete “${b.name}”?`, body: 'The board and everything placed on it will be removed. Pictures in your collection are kept.' })) { its.forEach(clear); del('boards', b.id); go('/vision') } }}>Delete board</Button><Button onClick={() => setCfg(false)}>Done</Button></div></Sheet>}
    {full && <Full b={b} its={its} W={W} H={H} onClose={() => setFull(false)} />}</>
}

function Panel({ i, up, onSwap, onRemove, onFront, onBack, onCopy }: { i: Item; up: (p: Partial<Item>) => void; onSwap: () => void; onRemove: () => void; onFront: () => void; onBack: () => void; onCopy: () => void }) {
  const s = useSettings(), opts: [string, string][] = [['', 'Nothing'], ...all<Fund>('funds').map(f => [`fund:${f.id}`, `${f.kind === 'goal' ? 'Goal' : 'Fund'}: ${f.name}`] as [string, string]), ...all('routines').map(r => [`habit:${r.id}`, `Habit: ${r.title}`] as [string, string]), ...all('events').filter(e => e.kind === 'milestone').map(e => [`mile:${e.id}`, `Milestone: ${e.title}`] as [string, string])]
  const col = (k: 'color' | 'bg', label: string, none?: boolean) => <div className="field"><span>{label}</span><div className="flex flex-wrap gap-1.5">{none && <button className={cx('chip !min-h-9 !px-2.5', !i[k] && '!border-wine')} onClick={() => up({ [k]: '' })}>None</button>}{PAL.map(c => <button key={c} aria-label={`${label} ${c}`} aria-pressed={i[k] === c} className={cx('h-9 w-9 rounded-2xl border border-line', i[k] === c && 'outline-2 outline-offset-1 outline-gold')} style={{ background: c }} onClick={() => up({ [k]: c })} />)}</div></div>
  return <div className="leaf pad mt-5" data-panel><div className="-ml-2 flex flex-wrap items-center gap-1"><IconBtn label="Bring to front" onClick={onFront}><ArrowUpToLine size={18} /></IconBtn><IconBtn label="Send to back" onClick={onBack}><ArrowDownToLine size={18} /></IconBtn><IconBtn label="Rotate" onClick={() => up({ rot: (((i.rot ?? 0) + 5 + 180) % 360) - 180 })}><RotateCw size={18} /></IconBtn><IconBtn label="Duplicate" onClick={onCopy}><Copy size={18} /></IconBtn><IconBtn label="Remove" onClick={onRemove}><Trash2 size={18} /></IconBtn>{i.type === 'image' && <Button v="text" sm onClick={onSwap}>Change picture</Button>}</div>
    <div className="mt-4 grid gap-5 sm:grid-cols-2">
      {(i.type === 'text' || i.type === 'quote') && <><Field label="Words" className="sm:col-span-2"><textarea className="input" rows={2} value={i.text ?? ''} onChange={e => up({ text: e.target.value })} /></Field>{i.type === 'quote' && <Field label="Who said it"><Input value={i.caption ?? ''} onText={v => up({ caption: v })} /></Field>}<Field label={`Size, ${i.fs ?? 48}`}><input type="range" min={16} max={160} value={i.fs ?? 48} onChange={e => up({ fs: +e.target.value })} /></Field>{i.type === 'text' && <div className="field"><span>Lettering</span><Chips label="Lettering" value={i.fit === 'sans' ? 'sans' : 'serif'} onChange={v => up({ fit: v || 'serif' })} options={[['serif', 'Elegant'], ['sans', 'Simple']]} /></div>}{col('color', 'Colour')}{col('bg', 'Paper behind', true)}</>}
      {i.type === 'image' && <><Field label="Caption"><Input value={i.caption ?? ''} onText={v => up({ caption: v })} /></Field><div className="field"><span>Frame</span><Chips label="Frame" value={i.frame ?? 'none'} onChange={v => up({ frame: v || 'none' })} options={[['none', 'Plain'], ['print', 'Print'], ['arch', 'Arch'], ['round', 'Round']]} /></div></>}
      {i.type === 'deco' && col('color', 'Colour')}
      <Field label={`Tilt, ${i.rot ?? 0}°`}><input type="range" min={-45} max={45} value={i.rot ?? 0} onChange={e => up({ rot: +e.target.value })} /></Field>
      {i.type !== 'deco' && <><Field label="Category"><Select value={i.cat ?? ''} onChange={v => up({ cat: v })} options={[['', 'None'], ...THEMES]} /></Field><Field label="Linked to" hint={opts.length < 2 ? `Savings goals, routines and milestones you add ${s.modules.finance ? 'in Finances, My Schedule and Important Dates' : 'elsewhere'} appear here.` : undefined}><Select value={i.link ?? ''} onChange={v => up({ link: v })} options={opts} /></Field><Field label="Target date"><Input type="date" value={i.date ?? ''} onText={v => up({ date: v })} /></Field></>}</div>
    {i.credit && <p className="muted small mt-5">Picture: {i.credit}. {i.page && <ExtLink href={i.page}>See the source</ExtLink>}</p>}</div>
}
function Full({ b, its, W, H, onClose }: { b: Rec; its: Item[]; W: number; H: number; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), [k, set] = useState(0.5), close = useCallback(() => { if (document.fullscreenElement) void document.exitFullscreen().catch(() => {}); onClose() }, [onClose])
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); void d.requestFullscreen?.().catch(() => {}); const f = () => set(Math.min(innerWidth / W, innerHeight / H)); f(); addEventListener('resize', f); let was = false; const g = () => { if (document.fullscreenElement) was = true; else if (was) onClose() }; document.addEventListener('fullscreenchange', g); return () => { removeEventListener('resize', f); document.removeEventListener('fullscreenchange', g) } }, [W, H, onClose])
  return <dialog ref={ref} aria-label={b.name} onCancel={e => { e.preventDefault(); close() }} className="m-0 h-dvh max-h-none w-screen max-w-none p-0" style={{ background: '#1f0a0f' }}><div className="absolute top-1/2 left-1/2 overflow-hidden" style={{ width: W * k, height: H * k, transform: 'translate(-50%,-50%)' }}><div className="relative origin-top-left overflow-hidden" style={{ width: W, height: H, transform: `scale(${k})`, ...bgOf(b.bg) }}>{its.map(i => <Piece key={i.id} i={i} />)}</div></div><button aria-label="Close full screen" onClick={close} className="absolute top-3 right-3 grid h-11 w-11 place-items-center rounded-full" style={{ background: 'rgb(31 10 15 / .7)', color: '#f8efe1' }}><X size={20} /></button></dialog>
}
