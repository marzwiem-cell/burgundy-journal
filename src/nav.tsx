import type { IconName } from './data/icons'
import type { Settings } from './lib/store'

export interface NavItem { to: string; label: string; icon: IconName; about: string; sub?: { to: string; label: string; icon: IconName }[]; on?: (s: Settings) => boolean }
export const NAV: NavItem[] = [
  { to: '/', label: 'Home', icon: 'home', about: 'Your day' },
  { to: '/schedule', label: 'My Schedule', icon: 'calendar', about: 'Shifts, sleep and plans' },
  { to: '/wellness', label: 'Wellness Studio', icon: 'care', about: 'Skin, water and movement', on: s => s.modules.wellness, sub: [{ to: '/wellness/skincare', label: 'Skincare', icon: 'serum' }, { to: '/wellness/hydration', label: 'Hydration', icon: 'drop' }, { to: '/wellness/walking', label: 'Walking', icon: 'walk' }, { to: '/wellness/workout', label: 'Workout Studio', icon: 'stretch' }] },
  { to: '/habits', label: 'Habits', icon: 'habits', about: 'A small garden of good days', on: s => s.modules.habits },
  { to: '/cycle', label: 'Cycle Studio', icon: 'cycle', about: 'Your cycle, in private', on: s => s.cycle.on },
  { to: '/spiritual', label: 'Spiritual Corner', icon: 'spiritual', about: 'Prayer, dhikr and reflection', on: s => s.spirit.on },
  { to: '/vision', label: 'Vision Board', icon: 'vision', about: 'Pictures of what you hope for', on: s => s.modules.vision },
  { to: '/cinema', label: 'Cinema Room', icon: 'cinema', about: 'Films and movie nights', on: s => s.modules.cinema },
  { to: '/library', label: 'Library', icon: 'library', about: 'Your shelves and reading room', on: s => s.modules.library },
  { to: '/wishes', label: 'Wishlist', icon: 'wishlist', about: 'What caught your eye', on: s => s.modules.wishes },
  { to: '/groceries', label: 'Groceries', icon: 'groceries', about: 'Written here, ticked in the shop', on: s => s.modules.groceries },
  { to: '/finances', label: 'Finances', icon: 'finance', about: 'Spending, saving and goals', on: s => s.modules.finance },
  { to: '/dates', label: 'Important Dates', icon: 'cake', about: 'Birthdays and appointments', on: s => s.modules.dates },
  { to: '/memories', label: 'My Memories', icon: 'image', about: 'Moments worth keeping', on: s => s.modules.memories },
  { to: '/review', label: 'Monthly Review', icon: 'letter', about: 'A letter to yourself', on: s => s.modules.review },
  { to: '/pet', label: 'Pet Corner', icon: 'paw', about: 'Care and memories', on: s => s.modules.pet },
  { to: '/work', label: 'Professional Life', icon: 'bag', about: 'Shifts and work notes', on: s => s.modules.work },
  { to: '/settings', label: 'Settings', icon: 'settings', about: 'Make it yours' },
]
export const visible = (s: Settings) => NAV.filter(n => n.on?.(s) ?? true).map(n => (n.to === '/cycle' && s.cycle.discreet ? { ...n, label: 'Notes', about: 'Private notes', icon: 'edit' as IconName } : n))
