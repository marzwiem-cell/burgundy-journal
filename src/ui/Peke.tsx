/** The journal's Pekingese: an original line drawing, used small and sparingly. */
export type PekePose = 'sit' | 'sleep' | 'read' | 'peek'
const FUR = '#e6cda8', DEEP = '#cda777', MASK = '#40251d', LINE = '#4b2c22'

function Head({ asleep, tilt = 0 }: { asleep?: boolean; tilt?: number }) {
  return (
    <g transform={`rotate(${tilt} 60 44)`} strokeLinejoin="round" strokeLinecap="round">
      {/* crown and cheeks */}
      <path d="M60 17c-13 0-24 6-28 16-3 8-2 18 3 25 6 8 15 11 25 11s19-3 25-11c5-7 6-17 3-25-4-10-15-16-28-16z" fill={FUR} stroke={LINE} strokeWidth="1.3" />
      {/* long feathered ears */}
      <path d="M36 23c-9 1-16 8-18 19-2 10-1 20-5 30 4 0 6-1 8-3 0 3-1 5-2 8 4-1 7-3 9-6 1 2 1 4 1 6 5-5 8-13 9-23 1-9 0-20-2-31z" fill={DEEP} stroke={LINE} strokeWidth="1.3" />
      <path d="M84 23c9 1 16 8 18 19 2 10 1 20 5 30-4 0-6-1-8-3 0 3 1 5 2 8-4-1-7-3-9-6-1 2-1 4-1 6-5-5-8-13-9-23-1-9 0-20 2-31z" fill={DEEP} stroke={LINE} strokeWidth="1.3" />
      <path d="M26 41c-2 8-2 16-4 24M31 44c-1 7-1 14-3 22M94 41c2 8 2 16 4 24M89 44c1 7 1 14 3 22" fill="none" stroke={LINE} strokeWidth=".8" opacity=".55" />
      {/* tuft */}
      <path d="M53 19c2-3 4-4 7-5 3 1 5 2 7 5M60 14v7M56 17l1 5M64 17l-1 5" fill="none" stroke={LINE} strokeWidth=".9" opacity=".7" />
      {/* the flat, dark face */}
      <path d="M60 37c-7 0-9 4-14 5-5 2-8 6-7 11 1 7 10 12 21 12s20-5 21-12c1-5-2-9-7-11-5-1-7-5-14-5z" fill={MASK} />
      <path d="M51 41c3-3 6-4 9-4s6 1 9 4" fill="none" stroke={FUR} strokeWidth="1" opacity=".55" />
      {asleep ? (
        <path d="M41 46c2.500 2.600 7 2.600 9.500 0M69.500 46c2.500 2.600 7 2.600 9.500 0" fill="none" stroke={FUR} strokeWidth="1.5" />
      ) : (
        <g className="eyes"><circle cx="45.500" cy="45" r="5" fill="#1d0f0b" stroke={FUR} strokeWidth=".7" /><circle cx="74.500" cy="45" r="5" fill="#1d0f0b" stroke={FUR} strokeWidth=".7" /><circle cx="47.300" cy="43" r="1.700" fill="#fdf6e9" /><circle cx="76.300" cy="43" r="1.700" fill="#fdf6e9" /></g>
      )}
      <path d="M55 45.500c0-2 10-2 10 0 0 2.400-3 4.200-5 4.200s-5-1.800-5-4.200z" fill="#120806" stroke={DEEP} strokeWidth=".6" />
      <path d="M60 50v3.200M60 53.200c-2 3-7 3.600-10.500 1.300M60 53.200c2 3 7 3.600 10.500 1.300" fill="none" stroke={DEEP} strokeWidth="1.1" />
      {!asleep && <path d="M57.600 56.200c.5 3.400 4.300 3.400 4.800 0z" fill="#c4817f" />}
    </g>
  )
}
const Fur = ({ d }: { d: string }) => <path d={d} fill="none" stroke={LINE} strokeWidth=".8" opacity=".5" strokeLinecap="round" />

export function Peke({ pose = 'sit', className }: { pose?: PekePose; className?: string }) {
  if (pose === 'peek') return (
    <svg viewBox="8 10 104 62" className={`peke ${className ?? ''}`} role="img" aria-label="A Pekingese looking over the page"><Head /><path d="M44 71c0-6 12-6 12 0M64 71c0-6 12-6 12 0" fill={FUR} stroke={LINE} strokeWidth="1.300" /></svg>
  )
  if (pose === 'sleep') return (
    <svg viewBox="4 22 172 82" className={`peke ${className ?? ''}`} role="img" aria-label="A Pekingese asleep">
      <g strokeLinejoin="round" strokeLinecap="round">
        <path d="M60 98c-8-20 4-45 34-50 28-4 54 8 60 28 3 9 1 17-5 22z" fill={FUR} stroke={LINE} strokeWidth="1.300" />
        <path d="M120 60c12-14 32-14 42-2 10 13 8 31-6 38-10 4-26 3-34-1 10-1 18-5 20-12 2-9-9-17-22-23z" fill={DEEP} stroke={LINE} strokeWidth="1.300" />
        <Fur d="M132 58c12-4 22 2 25 12M138 66c8 0 13 6 13 13M136 92c7 0 13-2 17-7M98 56c8-2 15-1 21 2M96 68c7-2 13 0 18 3M104 82c6-1 11 0 15 2" />
        <g transform="translate(-6 27)"><Head asleep tilt={-5} /></g>
        <path d="M10 99h160" stroke={LINE} strokeWidth="1" opacity=".5" />
      </g>
    </svg>
  )
  return (
    <svg viewBox="4 8 124 124" className={`peke ${className ?? ''}`} role="img" aria-label={pose === 'read' ? 'A Pekingese with a book' : 'A Pekingese sitting politely'}>
      <g strokeLinejoin="round" strokeLinecap="round">
        {/* plume tail */}
        <g className="tail"><path d="M86 112c16 2 31-6 34-22 2-12-5-23-15-25 3 5 3 9 1 13-3-3-6-4-10-4 4 5 4 11 0 16-4 6-10 9-14 10z" fill={DEEP} stroke={LINE} strokeWidth="1.300" />
        <Fur d="M108 70c5 8 4 19-3 27M112 78c2 9-2 18-10 23M100 78c3 7 1 14-5 19" /></g>
        {/* body and mane */}
        <path d="M34 62c-7 12-11 27-9 41 1 9 4 16 8 20h54c5-4 8-12 8-21 0-14-4-28-10-40z" fill={FUR} stroke={LINE} strokeWidth="1.300" />
        <path d="M30 60c-5 9-6 17-4 26 3-1 5-3 7-5 0 6 2 11 6 16 2-2 4-5 5-8 3 6 9 12 16 16 7-4 13-10 16-16 1 3 3 6 5 8 4-5 6-10 6-16 2 2 4 4 7 5 2-9 1-17-4-26z" fill="#f1dfc3" stroke={LINE} strokeWidth="1.100" />
        <Fur d="M46 72c1 6 3 11 6 16M60 74v20M74 72c-1 6-3 11-6 16M38 70c0 5 1 8 3 12M82 70c0 5-1 8-3 12" />
        {/* paws */}
        <path d="M42 123c-2-8 2-13 8-13s10 5 8 13zM62 123c-2-8 2-13 8-13s10 5 8 13z" fill="#f1dfc3" stroke={LINE} strokeWidth="1.200" />
        <Fur d="M48 118v4M53 118v4M68 118v4M73 118v4" />
        <Head tilt={pose === 'read' ? 0 : -2} />
        {pose === 'read' && (
          <g>
            <path d="M60 101c-9-6-22-8-36-6v30c14-2 27 0 36 6 9-6 22-8 36-6V95c-14-2-27 0-36 6z" fill="#681528" stroke="#430c1a" strokeWidth="1.200" />
            <path d="M60 101v30M31 101c7-.6 14 .6 21 3.600M68 104.600c7-3 14-4.200 21-3.600M31 119c7-.6 14 .6 21 3.600M68 122.600c7-3 14-4.200 21-3.600" fill="none" stroke="#d3b57c" strokeWidth=".9" />
            <path d="M38 98c-2-5 2-8 6-7s5 4 4 8zM72 99c-1-4 0-7 4-8s8 2 6 7z" fill="#f1dfc3" stroke={LINE} strokeWidth="1.100" />
          </g>
        )}
        {pose === 'sit' && <path d="M22 124h84" stroke={LINE} strokeWidth="1" opacity=".5" />}
      </g>
    </svg>
  )
}
