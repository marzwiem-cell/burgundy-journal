import { BookOpen, BriefcaseMedical, CalendarDays, CalendarHeart, Clapperboard, Coins, Feather, Flower2, Home, Images, Moon, NotebookPen, PawPrint, Settings as Cog, Sparkles, type LucideIcon } from 'lucide-react'
import type { Settings } from './lib/store'

export interface NavItem { to: string; label: string; icon: LucideIcon; about: string; sub?: { to: string; label: string }[]; on?: (s: Settings) => boolean }
export const NAV: NavItem[] = [
  { to: '/', label: 'Home', icon: Home, about: 'Your day' },
  { to: '/schedule', label: 'My Schedule', icon: CalendarDays, about: 'Shifts, sleep and plans' },
  { to: '/wellness', label: 'Wellness Studio', icon: Flower2, about: 'Skin, water and movement', on: s => s.modules.wellness, sub: [{ to: '/wellness/skincare', label: 'Skincare' }, { to: '/wellness/hydration', label: 'Hydration' }, { to: '/wellness/walking', label: 'Walking' }, { to: '/wellness/workout', label: 'Workout Studio' }] },
  { to: '/cycle', label: 'Cycle Studio', icon: CalendarHeart, about: 'Your cycle, in private', on: s => s.cycle.on },
  { to: '/spiritual', label: 'Spiritual Corner', icon: Moon, about: 'Prayer, dhikr and reflection', on: s => s.spirit.on },
  { to: '/vision', label: 'Vision Board', icon: Sparkles, about: 'Pictures of what you hope for', on: s => s.modules.vision },
  { to: '/cinema', label: 'Cinema Room', icon: Clapperboard, about: 'Films and movie nights', on: s => s.modules.cinema },
  { to: '/library', label: 'Library', icon: BookOpen, about: 'Your shelves and reading room', on: s => s.modules.library },
  { to: '/finances', label: 'Finances', icon: Coins, about: 'Spending, saving and goals', on: s => s.modules.finance },
  { to: '/dates', label: 'Important Dates', icon: NotebookPen, about: 'Birthdays and appointments', on: s => s.modules.dates },
  { to: '/memories', label: 'My Memories', icon: Images, about: 'Moments worth keeping', on: s => s.modules.memories },
  { to: '/review', label: 'Monthly Review', icon: Feather, about: 'A letter to yourself', on: s => s.modules.review },
  { to: '/pet', label: 'Pet Corner', icon: PawPrint, about: 'Care and memories', on: s => s.modules.pet },
  { to: '/work', label: 'Professional Life', icon: BriefcaseMedical, about: 'Shifts and work notes', on: s => s.modules.work },
  { to: '/settings', label: 'Settings', icon: Cog, about: 'Make it yours' },
]
export const visible = (s: Settings) => NAV.filter(n => n.on?.(s) ?? true).map(n => (n.to === '/cycle' && s.cycle.discreet ? { ...n, label: 'Notes', about: 'Private notes', icon: NotebookPen } : n))
