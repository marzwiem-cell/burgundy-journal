import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { cx } from './kit'

/**
 * A small jointed figure. Every demonstration in the exercise library is drawn
 * from two poses, given as limb angles (0 = right, 90 = down), so proportions
 * stay consistent and the movement between them can be animated.
 */
type P2 = [number, number]
export interface Pose { at: [Joint, number, number]; t: number; n?: number; c?: number; a: number[]; b?: number[]; l: number[]; m?: number[] }
type Joint = 'hip' | 'sh' | 'foot' | 'footM' | 'toe' | 'knee' | 'elbow' | 'hand'
export type Seg = 'thigh' | 'shin' | 'torso' | 'back' | 'upper' | 'fore' | 'shoulder' | 'hip' | 'neck'
export type Prop = ['chair' | 'wall' | 'step' | 'mat' | 'bench' | 'bottles' | 'towel' | 'counter' | 'cushion', number?, number?]
export interface Demo { view?: 'front'; poses: [Pose, Pose]; props?: Prop[]; hi: Seg[]; labels?: [string, string]; speed?: number }

const L = { torso: 46, neck: 9, head: 10, ua: 25, fa: 24, th: 38, sh: 37, ft: 13 }
const go = ([x, y]: P2, a: number, l: number): P2 => [x + l * Math.cos((a * Math.PI) / 180), y + l * Math.sin((a * Math.PI) / 180)]

function solve(p: Pose, front?: boolean) {
  const w = front ? 12 : 0, hw = front ? 7.5 : 0, b = p.b ?? p.a, m = p.m ?? p.l
  const hip: P2 = [0, 0], sh = go(hip, p.t, L.torso)
  const S = (o: number): P2 => [sh[0] + o, sh[1] + (front ? 3 : 0)], H = (o: number): P2 => [o, 0]
  const arm = (s: P2, q: number[]) => { const e = go(s, q[0], L.ua); return [s, e, go(e, q[1], L.fa)] }
  const leg = (h: P2, q: number[]) => { const k = go(h, q[0], L.th), f = go(k, q[1], L.sh); return [h, k, f, go(f, q[2] ?? 0, front ? 7 : L.ft)] }
  const A = arm(S(-w), p.a), B = arm(S(w), b), N = leg(H(-hw), p.l), M = leg(H(hw), m)
  const nk = go(sh, p.n ?? p.t, L.neck), hd = go(nk, p.n ?? p.t, L.head)
  const J: Record<Joint, P2> = { hip, sh, foot: N[2], footM: M[2], toe: N[3], knee: N[1], elbow: A[1], hand: A[2] }
  const [j, x, y] = p.at, dx = x - J[j][0], dy = y - J[j][1], mv = (q: P2): P2 => [q[0] + dx, q[1] + dy]
  const mid: P2 = [(hip[0] + sh[0]) / 2, (hip[1] + sh[1]) / 2], ctl = go(mid, p.t - 90, (p.c ?? 0) * 2)
  return { hip: mv(hip), sh: mv(sh), nk: mv(nk), hd: mv(hd), ctl: mv(ctl), A: A.map(mv), B: B.map(mv), N: N.map(mv), M: M.map(mv), headA: p.n ?? p.t }
}
const mix = (a: number, b: number, k: number) => a + (b - a) * k
function lerp(p: Pose, q: Pose, k: number): Pose {
  const v = (x: number[] = [], y: number[] = []) => x.map((n, i) => mix(n, y[i] ?? n, k))
  // Both poses share the same anchored joint, so contact points stay planted.
  return { at: [p.at[0], mix(p.at[1], q.at[1], k), mix(p.at[2], q.at[2], k)], t: mix(p.t, q.t, k), n: mix(p.n ?? p.t, q.n ?? q.t, k), c: mix(p.c ?? 0, q.c ?? 0, k), a: v(p.a, q.a), b: v(p.b ?? p.a, q.b ?? q.a), l: v(p.l, q.l), m: v(p.m ?? p.l, q.m ?? q.l) }
}
const d = (pts: P2[]) => 'M' + pts.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L')

const C = { far: '#8d6a57', skin: '#c99a7c', skinFar: '#a87c63', top: '#e9dcc6', topLine: '#b9a58a', leg: '#6a1a2c', legFar: '#4a1220', hair: '#33201a', shoe: '#d9c6a7', gold: '#c9a35c' }

function Fig({ pose, demo, ghost }: { pose: Pose; demo: Demo; ghost?: boolean }) {
  const front = demo.view === 'front', s = solve(pose, front), hi = demo.hi
  const seg = (q: P2[], w: number, c: string, k?: string) => <path key={k} d={d(q)} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  const Leg = (q: P2[], near: boolean) => <g>{seg(q.slice(0, 3), 11.5, near ? C.leg : C.legFar)}{seg([q[0], q[1]], 14, near ? C.leg : C.legFar)}{seg([q[2], q[3]], 6.5, near ? C.shoe : '#b39d80')}
    {(near || front) && hi.includes('thigh') && seg([mixP(q[0], q[1], 0.18), mixP(q[0], q[1], 0.85)], 3.2, C.gold)}{(near || front) && hi.includes('shin') && seg([mixP(q[1], q[2], 0.12), mixP(q[1], q[2], 0.62)], 3.2, C.gold)}</g>
  const Arm = (q: P2[], near: boolean) => <g>{seg(q, 7, near || front ? C.skin : C.skinFar)}{seg([q[0], mixP(q[0], q[1], 0.45)], 9.5, near || front ? C.top : C.topLine)}{demo.props?.some(p => p[0] === 'bottles') && <rect x={q[2][0] - 4} y={q[2][1] - 8} width="8" height="16" rx="2.500" fill="#b9cbc6" stroke="#6f8681" strokeWidth=".8" />}
    {(near || front) && hi.includes('upper') && seg([mixP(q[0], q[1], 0.3), mixP(q[0], q[1], 0.92)], 2.8, C.gold)}{(near || front) && hi.includes('shoulder') && <circle cx={q[0][0]} cy={q[0][1]} r="3.400" fill={C.gold} />}</g>
  const T = `M${s.hip.join(' ')}Q${s.ctl.join(' ')} ${s.sh.join(' ')}`
  const [hx, hy] = s.hd, ha = s.headA
  const [bx, by] = go([hx, hy], front ? -90 : ha - 125, front ? 11.5 : 11)
  return (
    <g opacity={ghost ? 0.25 : 1}>
      {!front && Arm(s.B, false)}{Leg(s.M, false)}
      {front && Leg(s.N, true)}
      {front ? <g><path d={`M${s.sh[0] - 13} ${s.sh[1] + 2}Q${s.sh[0]} ${s.sh[1] - 4} ${s.sh[0] + 13} ${s.sh[1] + 2}L${s.hip[0] + 9.5} ${s.hip[1] - 14}L${s.hip[0] + 13} ${s.hip[1] + 3}Q${s.hip[0]} ${s.hip[1] + 9} ${s.hip[0] - 13} ${s.hip[1] + 3}L${s.hip[0] - 9.5} ${s.hip[1] - 14}Z`} fill={C.top} stroke={C.topLine} strokeWidth="1" strokeLinejoin="round" /><path d={`M${s.hip[0] - 12} ${s.hip[1] - 5}L${s.hip[0] + 12} ${s.hip[1] - 5}L${s.hip[0] + 13} ${s.hip[1] + 4}Q${s.hip[0]} ${s.hip[1] + 9} ${s.hip[0] - 13} ${s.hip[1] + 4}Z`} fill={C.leg} /></g>
        : <g><path d={T} stroke={C.topLine} strokeWidth="20" fill="none" strokeLinecap="round" /><path d={T} stroke={C.top} strokeWidth="18" fill="none" strokeLinecap="round" /></g>}
      {seg([mixP(s.sh, s.nk, 0.2), s.hd], 6.5, C.skin)}
      {(hi.includes('torso') || hi.includes('back')) && !front && <path d={T} stroke={C.gold} strokeWidth="3.200" strokeDasharray="0 6 40 9" fill="none" strokeLinecap="round" transform={hi.includes('back') ? `translate(${go([0, 0], pose.t - 90, 5).join(' ')})` : `translate(${go([0, 0], pose.t + 90, 4).join(' ')})`} />}
      {hi.includes('torso') && front && <path d={`M${s.hip[0]} ${s.hip[1] - 10}V${s.sh[1] + 12}`} stroke={C.gold} strokeWidth="3.200" strokeLinecap="round" />}
      {!front && Leg(s.N, true)}
      {hi.includes('hip') && <circle cx={s.hip[0]} cy={s.hip[1] - (front ? 1 : 0)} r="4.200" fill={C.gold} />}
      <circle cx={bx} cy={by} r="5" fill={C.hair} />
      <circle cx={hx} cy={hy} r="10" fill={C.skin} />
      {front ? <path d={`M${hx - 10} ${hy + 1}A10 10 0 0 1 ${hx + 10} ${hy + 1}Q${hx} ${hy - 9} ${hx - 10} ${hy + 1}Z`} fill={C.hair} />
        : <path d="M-3 -10.500A10.500 10.500 0 1 0 -4 9.700Q-3 2 1 -2Q5 -5 6.500 -8Q2 -11 -3 -10.500Z" transform={`translate(${hx} ${hy}) rotate(${ha + 90})`} fill={C.hair} />}
      {hi.includes('neck') && seg([mixP(s.sh, s.nk, 0.1), mixP(s.nk, s.hd, 0.3)], 3, C.gold)}
      {Arm(s.A, true)}{front && Arm(s.B, true)}
      {demo.props?.some(p => p[0] === 'towel') && <path d={`M${s.A[2].join(' ')}L${s.N[3].join(' ')}`} stroke="#b98482" strokeWidth="2.500" />}
    </g>
  )
}
const mixP = (a: P2, b: P2, k: number): P2 => [mix(a[0], b[0], k), mix(a[1], b[1], k)]

function Props({ list = [] }: { list?: Prop[] }) {
  const s = { stroke: '#8f7760', strokeWidth: 1.4, fill: '#ded0b9', strokeLinejoin: 'round' as const }
  return <g>
    {list.map(([k, x = 0, y = 0], i) => k === 'chair' ? <g key={i} {...s}><path d={`M${x} 160V70h5v55h36v35h-4v-29H${x + 5}v29z`} /></g>
      : k === 'wall' ? <g key={i}><path d={`M${x} 6V160`} stroke="#8f7760" strokeWidth="2" /><path d={`M${x + (y || 1) * 7} 6V160`} stroke="#cdbb9f" strokeWidth="11" opacity=".5" /></g>
      : k === 'step' ? <rect key={i} x={x} y={144} width="52" height="16" {...s} />
      : k === 'bench' ? <g key={i} {...s}><path d={`M${x} 129h52v6h-5v25h-5v-25h-32v25h-5v-25h-5z`} /></g>
      : k === 'counter' ? <g key={i} {...s}><path d={`M${x} ${y || 74}h34v6h-5V160h-5V${(y || 74) + 6}h-24z`} /></g>
      : k === 'cushion' ? <rect key={i} x={x} y={y || 146} width="22" height="13" rx="5" {...s} fill="#c99c98" />
      : k === 'mat' ? <rect key={i} x="14" y="160" width="192" height="4" rx="2" fill="#b98482" /> : null)}
    <path d="M6 161.500H214" stroke="#b7a48f" strokeWidth="1" opacity={list.some(p => p[0] === 'mat') ? 0 : 1} />
  </g>
}
/** Standing poses need the full height; poses on the floor are framed closer. */
const low = (d: Demo) => d.poses.every(p => { const f = solve(p, d.view === 'front'); return [f.hip, f.sh, f.hd, ...f.A, ...f.B, ...f.N, ...f.M].every(q => q[1] > 54) }) && !d.props?.some(p => p[0] !== 'mat' && p[0] !== 'cushion')
const box = (d: Demo) => (low(d) ? '4 40 212 128' : '4 -20 212 188')

export function DemoStill({ demo, i, className, label }: { demo: Demo; i: 0 | 1; className?: string; label?: string }) {
  return <svg viewBox={box(demo)} className={className} role="img" aria-label={label ?? 'Exercise position'}><Props list={demo.props} /><Fig pose={demo.poses[i]} demo={demo} /></svg>
}
/** Moves between the two positions; pauses on request and respects reduced motion. */
export function DemoMotion({ demo, name, className, auto = true }: { demo: Demo; name: string; className?: string; auto?: boolean }) {
  const still = useRef(matchMedia('(prefers-reduced-motion: reduce)').matches).current
  const [run, setRun] = useState(auto && !still), [k, setK] = useState(0)
  const t = useRef(0)
  useEffect(() => {
    if (!run) return
    let id = 0, last = performance.now()
    const step = (n: number) => { t.current += (n - last) / 1000; last = n; const c = demo.speed ?? 3.6, x = (t.current % c) / c, tri = x < 0.42 ? x / 0.42 : x < 0.54 ? 1 : x < 0.94 ? 1 - (x - 0.54) / 0.4 : 0; setK(tri * tri * (3 - 2 * tri)); id = requestAnimationFrame(step) }
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id)
  }, [run, demo])
  return (
    <div className={cx('relative', className)}>
      <svg viewBox={box(demo)} className="w-full" role="img" aria-label={`${name}, demonstrated`}><Props list={demo.props} /><Fig pose={lerp(demo.poses[0], demo.poses[1], k)} demo={demo} /></svg>
      <button className="icon-btn absolute right-1 bottom-1 bg-leaf/80" aria-label={run ? 'Pause demonstration' : 'Play demonstration'} onClick={() => setRun(!run)}>{run ? <Pause size={17} strokeWidth={1.500} /> : <Play size={17} strokeWidth={1.500} />}</button>
    </div>
  )
}
