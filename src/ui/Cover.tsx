import { useSettings } from '../lib/store'
import { cx } from './kit'
import { Peke } from './Peke'

const files = import.meta.glob<string>('../assets/covers/*.jpg', { eager: true, import: 'default', query: '?url' })
export const COVERS = Object.fromEntries(Object.entries(files).map(([k, v]) => [k.split('/').pop()!.replace('.jpg', ''), v]))
export function Cover({ name, className, mascot, children }: { name?: string; className?: string; mascot?: boolean; children?: React.ReactNode }) {
  const s = useSettings(), src = COVERS[name ?? s.cover] ?? COVERS.roses
  return (
    <div className={cx('relative rounded-[28px]', className)}>
      <div className="absolute inset-0 overflow-hidden rounded-[inherit]" style={{ background: '#5a1626' }}>{src && <img src={src} alt="" className="cover-img h-full w-full object-cover" />}</div>
      {mascot && s.mascot && <Peke pose="sit" className="absolute -bottom-3 left-4 h-20 w-auto drop-shadow-[0_6px_8px_rgb(45_20_16/0.35)] lg:h-24" />}
      {children && <div className="relative h-full">{children}</div>}
    </div>
  )
}
