/** Small drawn ornaments for the vision boards. */
export const DECO: [string, string][] = [['sprig', 'Sprig'], ['bow', 'Bow'], ['heart', 'Heart'], ['star', 'Star'], ['moon', 'Moon'], ['arch', 'Arch'], ['circle', 'Circle'], ['tape', 'Paper tape'], ['line', 'Fine line']]
export function Deco({ name, color }: { name: string; color: string }) {
  const s = { fill: 'none', stroke: color, strokeWidth: 2.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }, f = { fill: color }
  const g: Record<string, React.ReactNode> = {
    sprig: <><path {...s} d="M50 96C48 66 50 36 58 6" /><path {...f} d="M49 78C30 78 20 68 16 56c16-2 29 6 33 22ZM50 60c18-2 28-12 31-24-17-1-29 8-31 24ZM51 44C36 42 28 33 26 22c14 0 23 8 25 22ZM55 26c14-2 21-9 23-19-13 0-21 7-23 19Z" /></>,
    bow: <><path {...f} d="M50 46C38 26 18 18 8 26c-6 6-4 28 2 34 8 6 30 0 40-10Zm0 0c12-20 32-28 42-20 6 6 4 28-2 34-8 6-30 0-40-10Z" opacity=".9" /><path {...s} strokeWidth="5" d="M48 52C42 68 34 80 24 90M52 52c6 16 14 28 24 38" /><rect {...f} x="43" y="40" width="14" height="16" rx="4" /></>,
    heart: <path {...f} d="M50 88C22 66 8 50 8 32 8 18 18 10 29 10c9 0 17 5 21 14 4-9 12-14 21-14 11 0 21 8 21 22 0 18-14 34-42 56Z" />,
    star: <path {...f} d="M50 4c4 30 16 42 46 46-30 4-42 16-46 46-4-30-16-42-46-46 30-4 42-16 46-46Z" />,
    moon: <path {...f} d="M68 8C40 10 20 30 20 54c0 22 18 40 40 40 12 0 22-4 30-12-30 4-52-14-52-40 0-14 10-28 30-34Z" />,
    arch: <path {...f} d="M12 98V48a38 38 0 0 1 76 0v50Z" />, circle: <circle {...f} cx="50" cy="50" r="48" />,
    tape: <path {...f} opacity=".8" d="M2 30l3 5-3 5 3 5-3 5 3 5-3 5 3 5-3 5h96l-3-5 3-5-3-5 3-5-3-5 3-5-3-5 3-5Z" />, line: <path {...s} d="M2 50h96" vectorEffect="non-scaling-stroke" />,
  }
  return <svg viewBox="0 0 100 100" preserveAspectRatio={name === 'tape' || name === 'line' || name === 'arch' ? 'none' : 'xMidYMid meet'} className="h-full w-full" aria-hidden>{g[name]}</svg>
}
