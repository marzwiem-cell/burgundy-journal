import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ICONS, type IconName } from '../data/icons'
import { MOTIFS, type MotifName } from '../data/motifs'
import { cx } from './kit'

/** One icon of the journal's own line set. */
export const Ico = ({ n, size = 24, className, sw }: { n: IconName; size?: number; className?: string; sw?: number }) => <svg className={cx('ico', className)} viewBox="0 0 24 24" width={size} height={size} strokeWidth={sw} aria-hidden dangerouslySetInnerHTML={{ __html: ICONS[n] }} />
// Every line is given the same length on paper, so a drawing can trace itself when its page opens.
const pen = (s: string) => s.replace(/<(path|circle)(?! class="f")/g, '<$1 pathLength="1"')
export const Motif = ({ n, className }: { n: MotifName; className?: string }) => <svg className={cx('motif', className)} viewBox="0 0 92 78" aria-hidden dangerouslySetInnerHTML={{ __html: pen(MOTIFS[n]) }} />

/** A picture to press: the drawing nods, and a small seal fills in. */
export function Tile({ n, label, aria, sub, on, onChange, arch, wide }: { n: IconName; label: string; aria?: string; sub?: string; on: boolean; onChange: (b: boolean) => void; arch?: boolean; wide?: boolean }) {
  return <label className={cx('tile', arch && 'arch', wide && 'wide', on && 'on')}><input type="checkbox" checked={on} aria-label={aria ?? label} onChange={e => onChange(e.target.checked)} /><Ico n={n} size={30} sw={1.2} /><span className="tile-t">{label}{sub && <small>{sub}</small>}</span><i className="seal" /></label>
}
export const LinkTile = ({ n, label, sub, to, arch, wide }: { n: IconName; label: string; sub?: string; to: string; arch?: boolean; wide?: boolean }) => <Link to={to} className={cx('tile', arch && 'arch', wide && 'wide')}><Ico n={n} size={30} sw={1.2} /><span className="tile-t">{label}{sub && <small>{sub}</small>}</span></Link>

/** A figure whose digits roll to their new value. */
export const Roll = ({ v }: { v: string | number }) => <>{[...String(v)].map((c, i, a) => /\d/.test(c) ? <span key={`${a.length - i}${c}`} className="dg" style={{ ['--i' as any]: i }}>{c}</span> : c)}</>

/** Progress as a ring around an icon. */
export function Ring({ n, label, share, to, size = 54 }: { n: IconName; label: string; share: number; to: string; size?: number }) {
  const r = Math.min(1, Math.max(0, share)), full = r >= 1
  return <Link to={to} className={cx('dayring', full && 'full')} aria-label={`${label}, ${full ? 'complete' : `${Math.round(r * 100)} percent`}`}><span style={{ width: size, height: size }}><svg viewBox="0 0 54 54" aria-hidden><circle cx="27" cy="27" r="24.500" /><circle className="v" cx="27" cy="27" r="24.500" pathLength="100" strokeDasharray={`${r * 100} 200`} strokeOpacity={r ? 1 : 0} /></svg><Ico n={n} size={25} sw={1.3} /></span>{label}</Link>
}

/* ---------- the water vase ---------- */
const TOP = 160, BOT = 286
const VASE = 'M58 126C60 140 64 144 63 152C58 172 42 190 42 222C42 252 54 274 62 286Q64 290 70 290H110Q116 290 118 286C126 274 138 252 138 222C138 190 122 172 117 152C116 144 120 140 122 126'
// Where each rose sits: x, y, size, turn. The order is the order of opening, from the glass upward.
const SPOTS = [[62, 104, .86, -30], [122, 100, .9, 25], [84, 84, 1, 0], [40, 84, .8, -50], [138, 74, .86, 45], [104, 62, 1.05, 12], [62, 58, .95, -20], [32, 54, .74, -45], [124, 42, .9, 30], [88, 34, 1, -6], [54, 28, .78, -28], [106, 14, .74, 14]]
const TWIGS = 'M94 280C98 220 84 170 90 126C94 96 98 66 92 38M90 122C82 108 72 106 62 104M91 116C102 106 112 102 122 100M62 104C54 96 46 90 40 84M122 100C130 92 134 84 138 74M94 88C84 76 72 68 62 58M96 72C108 60 118 50 124 42M62 58C52 58 42 58 32 54M62 58C58 48 56 38 54 28M92 40C96 28 102 20 106 14'
const LEAVES = [[76, 107, -70], [108, 104, 60], [50, 92, -100], [131, 88, 110], [78, 72, -95], [111, 57, 105], [46, 58, -140], [97, 26, 80]]
const PETAL = 'M0 0C-9 -3 -10 -13 -4 -16Q0 -17.500 4 -16C10 -13 9 -3 0 0Z'
const Rose = () => <>{[0, 72, 144, 216, 288].map(a => <path key={a} d={PETAL} transform={`rotate(${a})`} fill="url(#vp)" stroke="#8a3a49" strokeOpacity=".35" strokeWidth=".5" />)}{[36, 108, 180, 252, 324].map(a => <path key={a} d={PETAL} transform={`rotate(${a}) scale(.68)`} fill="url(#vq)" stroke="#7a2435" strokeOpacity=".35" strokeWidth=".6" />)}<circle r="4.200" fill="#7d1f34" /><path d="M-2.600 .6C-3 -2.400 .8 -3.600 2.400 -1.400C3.600 .8 1 3 -.8 1.800C-2 .8 -.8 -.8 .4 -.3" fill="none" stroke="#e9b9b2" strokeWidth=".8" strokeLinecap="round" /></>
const Bud = () => <><path d="M0 3C-5 0 -4.500 -7 0 -10C4.500 -7 5 0 0 3Z" fill="#9c3f50" /><path d="M0 4C-4 3 -5 -1 -3.500 -4C-1.500 -3 0 0 0 4C0 0 1.500 -3 3.500 -4C5 -1 4 3 0 4Z" fill="#8b9a72" /></>
const rib = (t: number) => `M${90 + t * 27} 150C${90 + t * 32} 172 ${90 + t * 48} 190 ${90 + t * 48} 222C${90 + t * 48} 252 ${90 + t * 36} 274 ${90 + t * 28} 290`
const WAVE = 'c20-5 40-5 60 0s40 5 60 0 40-5 60 0 40 5 60 0 40-5 60 0 40 5 60 0V160H-160z'
/** The water of the day: a ribbed glass vase whose roses open, bud by bud, up to the goal. */
export function Vase({ ml, goal, cup, className }: { ml: number; goal: number; cup: number; className?: string }) {
  const r = Math.min(1, ml / Math.max(1, goal)), y = ml ? BOT - (BOT - TOP) * r : BOT + 14, n = Math.min(SPOTS.length, Math.max(5, Math.ceil(goal / Math.max(50, cup)))), open = r >= 1 ? n : Math.floor(r * n + 1e-6)
  const [was, set] = useState({ ml, open, from: open, pour: 0 })
  if (was.ml !== ml) set({ ml, open, from: ml > was.ml ? was.open : open, pour: ml > was.ml ? was.pour + 1 : 0 })
  return <svg className={cx('vase', className)} viewBox="0 -6 180 304" role="img" aria-label={`${Math.round(r * 100)} percent of today’s water`}>
    <defs><clipPath id="vc"><path d={VASE + 'z'} /></clipPath><radialGradient id="vp" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="17"><stop stopColor="#a13a4e" /><stop offset=".6" stopColor="#d08d8e" /><stop offset="1" stopColor="#f0d3cb" /></radialGradient><radialGradient id="vq" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="17"><stop stopColor="#7d1f34" /><stop offset="1" stopColor="#c97c81" /></radialGradient><linearGradient id="vw" x2="0" y2="1"><stop stopColor="#c6dcda" /><stop offset="1" stopColor="#8fb2b4" /></linearGradient><linearGradient id="vg"><stop stopColor="#fff" stopOpacity=".5" /><stop offset=".3" stopColor="#fff" stopOpacity=".05" /><stop offset=".8" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity=".4" /></linearGradient></defs>
    <ellipse cx="96" cy="290" rx="58" ry="5" className="sh" /><path d={VASE + 'z'} className="gl" />
    <g className="branch"><path d={TWIGS} className="tw" />
      {LEAVES.map(([x, ly, a], i) => <path key={i} transform={`translate(${x} ${ly}) rotate(${a})`} d="M0 0C-5 -5 -5 -13 0 -18C5 -13 5 -5 0 0Z" className="lv" />)}
      {SPOTS.slice(n).map(([x, ly, , a], i) => <path key={i} transform={`translate(${x} ${ly + 1}) rotate(${a}) scale(.8)`} d="M0 0C-5 -5 -5 -13 0 -18C5 -13 5 -5 0 0Z" className="lv" />)}
      {SPOTS.slice(0, n).map(([x, sy, k, a], i) => <g key={i} transform={`translate(${x} ${sy}) rotate(${a}) scale(${k})`}><g key={i < open ? 'o' : 'b'} className={i < open && i >= was.from && was.pour ? 'opens' : undefined}>{i < open ? <Rose /> : <Bud />}</g></g>)}</g>
    <g clipPath="url(#vc)"><g className="lvl" style={{ transform: `translateY(${y}px)` }}><path className="wv b" d={`M-160 0${WAVE}`} fill="#d8e8e4" opacity=".75" /><path className="wv" d={`M-130 2${WAVE}`} fill="url(#vw)" opacity=".72" />{was.pour > 0 && <g className="rip" key={was.pour}><ellipse cx="90" cy="1" rx="10" ry="2" /><ellipse cx="90" cy="1" rx="10" ry="2" /></g>}</g>
      {[-.82, -.56, -.28, 0, .28, .56, .82].map(t => <path key={t} d={rib(t)} className="rb" />)}<rect x="40" y="120" width="100" height="172" fill="url(#vg)" /></g>
    {was.pour > 0 && <path key={was.pour} className="jet" d={`M104 92C104 104 103 120 102 ${Math.max(150, y).toFixed(0)}`} />}
    <path d={VASE} className="ol" /><ellipse cx="90" cy="126" rx="32" ry="4" className="ol" />
  </svg>
}

/* ---------- the misbaha ---------- */
const N = 33
const BEADS = Array.from({ length: N }, (_, i) => { const a = ((i + 1) * 2 * Math.PI) / (N + 1) + Math.PI / 2; return [110 + 92 * Math.cos(a), 104 + 92 * Math.sin(a)] })
/** Pearls on a gold cord, with a burgundy tassel. Each one said turns to garnet. */
export const Strand = ({ lit }: { lit: number }) => <svg viewBox="0 0 220 286" className="strand" aria-hidden><defs><radialGradient id="bp" cx=".35" cy=".3" r=".8"><stop stopColor="#fff" /><stop offset=".55" stopColor="#f5ebdf" /><stop offset="1" stopColor="#cdb7a4" /></radialGradient><radialGradient id="bw" cx=".35" cy=".28" r=".85"><stop stopColor="#e8a3a6" /><stop offset=".35" stopColor="#9c2c43" /><stop offset="1" stopColor="#4a0f1e" /></radialGradient><radialGradient id="bg" cx=".35" cy=".3" r=".8"><stop stopColor="#fff3cf" /><stop offset=".45" stopColor="#d9b871" /><stop offset="1" stopColor="#94703a" /></radialGradient></defs>
  <circle cx="110" cy="104" r="92" className="cord" />{BEADS.map(([x, y], i) => <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r="7.600" className={cx('bd', i < lit && 'on', i === lit - 1 && 'last')} />)}
  <g className="tassel"><path d="M110 196v10" className="cord" /><path d="M110 197c7 0 9 7 7 14l-3 15h-8l-3-15c-2-7 0-14 7-14z" fill="url(#bg)" /><circle cx="110" cy="231" r="5" fill="url(#bg)" /><path d="M103 238h14l5 38q-12 6-24 0z" fill="#7d1f34" opacity=".85" /><path d="M106 242l-3 35M110 242v37M114 242l3 35" fill="none" stroke="#d3b57c" strokeWidth=".8" /><rect x="102" y="235" width="16" height="6" rx="3" fill="url(#bg)" /></g></svg>

/* ---------- the garden of the month ---------- */
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) }
/** One stem a day, as tall as the day was full. A quiet day is simply bare ground. */
export function Garden({ days, today }: { days: [string, number][]; today: string }) {
  const n = days.length, W = 340, G = 126, col = ['#b5485b', '#e3b3ac', '#8d2238', '#efd3c5']
  return <svg className="garden" viewBox={`0 -8 ${W} 144`} role="img" aria-label={`Garden of the month, ${days.filter(d => d[1]).length} days have grown`}><path d={`M4 ${G}Q90 ${G - 3} 170 ${G}T336 ${G}`} fill="none" stroke="var(--gold)" strokeWidth=".8" />{days.map(([d, v], i) => {
    const x = 10 + (i * (W - 20)) / (n - 1), a = rnd(i + 3), lean = (rnd(i + 40) - .5) * 12, h = 16 + (a * 46 + 30) * Math.min(1, v / .85), tx = x + lean, ty = G - h, c = col[i % 4]
    const leaf = (t: number, s: number) => { const k = s * (5 + 3 * a); return <path d={`M${(x + lean * t * t).toFixed(1)} ${(G - h * t).toFixed(1)}q${k} -1 ${k * 1.3} -7q${-k} 1 ${-k * 1.3} 7z`} fill="#93a07c" /> }
    return <g key={d}>{v > 0 && <g className="stem" style={{ ['--i' as any]: i }}><title>{`${+d.slice(8)}`}</title><path d={`M${x.toFixed(1)} ${G}q0 ${(-h * .55).toFixed(1)} ${lean.toFixed(1)} ${(-h).toFixed(1)}`} fill="none" stroke="#7f8d68" strokeWidth="1.100" strokeLinecap="round" />{leaf(.38, i % 2 ? 1 : -1)}{v >= .35 && leaf(.62, i % 2 ? -1 : 1)}
        {v >= .7 ? <g transform={`translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(.42)`}>{[0, 72, 144, 216, 288].map(r => <path key={r} d={PETAL} transform={`rotate(${r + a * 60})`} fill={c} />)}{[36, 108, 180, 252, 324].map(r => <path key={r} d={PETAL} transform={`rotate(${r + a * 60}) scale(.6)`} fill={col[(i + 2) % 4]} opacity=".7" />)}<circle r="3.500" fill="#d3b57c" /></g>
          : v >= .35 ? <path d={`M${tx.toFixed(1)} ${(ty + 1).toFixed(1)}c-3.4 -2 -3 -7 0 -9.500c3 2.500 3.400 7.500 0 9.500z`} fill={c} /> : <>{leaf(.98, 1)}{leaf(.98, -1)}</>}</g>}<circle cx={x.toFixed(1)} cy={G + 5} r={d === today ? 2.4 : 1} fill={d === today ? 'var(--gold)' : 'var(--taupe)'} /></g> })}</svg>
}
