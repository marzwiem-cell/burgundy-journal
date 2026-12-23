import { useState } from 'react'
import { cx } from './kit'

export interface Bar { label: string; value: number; tip?: string; sub?: string }
const nice = (m: number) => { if (m <= 0) return 1; const p = 10 ** Math.floor(Math.log10(m)); return [1, 2, 2.5, 5, 10].map(k => k * p).find(x => x >= m)! }

/** Column chart with an optional target line, hover values and a table view. */
export function Columns({ data, target, unit = '', label, height = 170 }: { data: Bar[]; target?: number; unit?: string; label: string; height?: number }) {
  const [on, set] = useState<number | null>(null), [table, setTable] = useState(false)
  const top = nice(Math.max(target ?? 0, ...data.map(d => d.value)))
  const every = data.length > 16 ? Math.ceil(data.length / 8) : 1
  const a = on === null ? null : data[on]
  const f = (n: number) => `${+n.toFixed(1)}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (unit ? ` ${unit}` : '')
  return (
    <figure>
      <figcaption className="mb-3 flex items-baseline justify-between gap-4 text-sm text-soft"><span>{label}</span><button className="link small" onClick={() => setTable(!table)}>{table ? 'Show chart' : 'Show as table'}</button></figcaption>
      {table ? (
        <div className="max-h-64 overflow-auto"><table className="w-full text-sm"><tbody>{data.map((d, i) => <tr key={i} className="border-t border-line"><th scope="row" className="py-1.5 text-left font-normal text-soft">{d.tip ?? d.label}</th><td className="py-1.5 text-right">{f(d.value)}</td></tr>)}</tbody></table></div>
      ) : (
        <div className="relative pl-11">
          <div className="relative" style={{ height }} onMouseLeave={() => set(null)}>
            {[0, 0.5, 1].map(t => <div key={t} className="absolute inset-x-0 border-t border-line" style={{ bottom: `${t * 100}%` }}><span className="absolute -left-11 w-9 -translate-y-1/2 text-right text-xs text-soft tabular-nums">{+(top * t).toFixed(1) >= 10000 ? `${top * t / 1000}K` : +(top * t).toFixed(1)}</span></div>)}
            <div className="absolute inset-0 flex items-end">{data.map((d, i) => (
              <button type="button" key={i} aria-label={`${d.tip ?? d.label}: ${f(d.value)}`} className="flex h-full flex-1 items-end justify-center px-px" onMouseEnter={() => set(i)} onFocus={() => set(i)} onBlur={() => set(null)} onClick={() => set(i)}>
                <span className="bar-up block w-full max-w-6 rounded-t-[9px] transition-[height,background-color] duration-700 ease-out" style={{ height: `${(d.value / top) * 100}%`, minHeight: d.value > 0 ? 3 : 0, background: on === i ? 'var(--gold)' : 'linear-gradient(var(--wine),var(--rose))' }} /></button>))}</div>
            {!!target && target > 0 && <div className="pointer-events-none absolute inset-x-0 border-t-[1.5px] border-dashed border-soft" style={{ bottom: `${(target / top) * 100}%` }}><span className={cx('absolute right-0 bg-leaf/80 px-1 text-xs text-soft', target / top > 0.88 ? 'top-0.5' : 'bottom-0.5')}>Target {f(target)}</span></div>}
            {a && <div className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full rounded-2xl px-2.5 py-1.5 text-xs whitespace-nowrap" style={{ left: `clamp(3rem, ${((on! + 0.5) / data.length) * 100}%, calc(100% - 3rem))`, background: '#430c1a', color: '#f8efe1' }}><b className="font-semibold">{f(a.value)}</b> {a.tip ?? a.label}{a.sub && <span className="block opacity-80">{a.sub}</span>}</div>}
          </div>
          <div className="mt-1.5 flex text-xs text-soft">{data.map((d, i) => <span key={i} className="flex-1 overflow-visible text-center whitespace-nowrap">{i % every === 0 ? every === 1 && data.length > 8 ? <><span className="max-sm:hidden">{d.label}</span><span className="sm:hidden">{d.label.slice(0, 1)}</span></> : d.label : ''}</span>)}</div>
        </div>
      )}
    </figure>
  )
}
export function HBars({ data, unit = '', label, show }: { data: Bar[]; unit?: string; label: string; show?: (n: number) => string }) {
  const top = Math.max(1, ...data.map(d => d.value))
  return <figure aria-label={label}><ul className="grid gap-3">{data.map(d => <li key={d.label} title={d.sub}><div className="mb-1 flex justify-between gap-3 text-sm"><span>{d.label}</span><span className="tabular-nums">{show?.(d.value) ?? <>{d.value.toLocaleString('en-GB', { maximumFractionDigits: 3 })}{unit && ` ${unit}`}</>}</span></div><div className="h-2"><div className="h-full rounded-full" style={{ width: `${(d.value / top) * 100}%`, background: 'linear-gradient(90deg,var(--rose),var(--wine))', animation: 'grow .9s var(--ease-out)', transition: 'width .7s var(--ease-out)' }} /></div></li>)}</ul></figure>
}
export const Figure = ({ value, label, className }: { value: string; label: string; className?: string }) => <div className={cx('min-w-0', className)}><dd className="num text-[clamp(1.3rem,1rem+1.4vw,2.1rem)] whitespace-nowrap">{value}</dd><dt className="mt-1.5 text-sm text-soft">{label}</dt></div>
export const Figures = ({ items }: { items: [string, string][] }) => <dl className="grid grid-cols-2 gap-x-6 gap-y-6 leaf pad sm:flex sm:flex-wrap sm:gap-x-14">{items.map(([v, l]) => <Figure key={l} value={v} label={l} />)}</dl>
