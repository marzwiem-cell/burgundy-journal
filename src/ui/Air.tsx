import { memo, type CSSProperties } from 'react'

/**
 * What lies behind every page: by day soft light, the shadow of a rose branch and drifting petals;
 * by evening stars, a few fireflies and now and then a shooting star. Each layer is one still picture
 * that the phone only slides, turns or fades.
 */
const seed = (() => { let a = 7; return () => { a = (a * 16807) % 2147483647; return a / 2147483647 } })()
const url = (s: string) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`
const stars = (n: number, r0: number, r1: number, glow?: boolean) => url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 420">${Array.from({ length: n }, () => { const x = (seed() * 416 + 2).toFixed(1), y = (seed() * 416 + 2).toFixed(1), r = r0 + seed() * (r1 - r0), c = ['#F6E3CF', '#FFFAF0', '#F0D9DC'][Math.floor(seed() * 3)]; return (glow ? `<circle cx="${x}" cy="${y}" r="${(r * 3.4).toFixed(1)}" fill="${c}" opacity=".14"/>` : '') + `<circle cx="${x}" cy="${y}" r="${r.toFixed(2)}" fill="${c}"/>` }).join('')}</svg>`)
function branch() {
  let s = ''
  const rose = (x: number, y: number, k: number) => { s += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${k})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-11" rx="11" ry="13" transform="rotate(${a})"/>`).join('')}</g>` }
  const twig = (x: number, y: number, a: number, n: number, k: number) => {
    let d = `M${x} ${y}`, l = ''
    for (let i = 0; i < n; i++) { x += Math.cos(a) * 19 * k; y += Math.sin(a) * 19 * k; a += .055; d += `L${x.toFixed(1)} ${y.toFixed(1)}`; for (const q of [-1, 1]) l += `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 57.3 + q * (42 + seed() * 22)).toFixed(0)}) scale(${(k * (1 - (i / n) * .4)).toFixed(2)})" d="M0 0C8 -11 24 -12 34 0C24 11 8 10 0 0Z"/>` }
    s += `<path d="${d}" fill="none" stroke="#6b2a33" stroke-width="${2.4 * k}"/>${l}`; rose(x, y, k)
  }
  twig(330, -20, 2.35, 12, 1); twig(268, 38, 1.75, 7, .8); twig(215, 92, 2.9, 6, .78); twig(345, 40, 1.95, 9, .85)
  return url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 340"><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter><g filter="url(#b)" fill="#6b2a33">${s}</g></svg>`)
}
const LAYERS = { '--st1': stars(80, .35, .7), '--st2': stars(26, .6, 1.05), '--st3': stars(12, .9, 1.4, true), '--branch': branch() } as CSSProperties
const FLY = Array.from({ length: 8 }, (_, i) => ({ '--y': `${(6 + seed() * 78).toFixed(0)}vh`, '--x': `${(4 + seed() * 90).toFixed(0)}vw`, '--d': `${(17 + seed() * 15).toFixed(1)}s`, '--w': `${(-seed() * 30).toFixed(1)}s`, '--k': (.8 + (i % 3) * .25).toFixed(2) }) as CSSProperties)
export const Air = memo(() => <div id="air" aria-hidden style={LAYERS}><i className="glow" /><i className="shade" /><i className="ray" /><i className="st s1" /><i className="st s2" /><i className="st s3" /><i className="shoot" />{FLY.map((f, i) => <i key={i} className="fly" style={f} />)}</div>)
