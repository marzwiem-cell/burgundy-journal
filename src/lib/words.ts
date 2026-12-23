import { getSettings } from './store'

/** Small kind words, said once at the moment something is complete. None of them scold, compare or count what was not done. */
const DONE = {
  top3: ['All three are done. The rest of the day is a bonus.', 'Everything that mattered most today is done. Lovely.', 'Three for three. Enjoy the space it leaves.'],
  prayers: ['All five prayers. May Allah accept them.', 'Your five prayers are complete. May they bring you peace.'],
  quran: ['Your pages for today are read. May they be a light for you.', 'Today’s Qur’an is complete. May Allah accept it.'],
  adhkar: ['May they keep you safe and at peace.', 'Peaceful words to carry with you.'],
  water: ['Every rose is open. Your body thanks you.', 'Well watered, like any flower.'],
  walk: ['Your walk is done. Fresh air suits you.', 'Your legs and your mind both thank you.'],
  care: ['Ritual complete. You look after yourself beautifully.', 'A few soft minutes, just for you.', 'Glowing already. Well looked after.'],
  own: ['Done, just as you wanted.', 'A small promise to yourself, kept.', 'Lovely. That one is for you.', 'Little by little, it becomes part of you.'],
  basket: ['All in the basket. Well shopped.'],
}
const last: Record<string, number> = {}
export function praise(k: keyof typeof DONE): string | undefined {
  if (!getSettings().kind) return
  const l = DONE[k]; let i = Math.floor(Math.random() * l.length); if (i === last[k]) i = (i + 1) % l.length
  last[k] = i; return l[i]
}
const GENTLE = ['A gentle day. These few things are enough.', 'Only the essentials today, and even those can wait.', 'Softly today. Nothing here is urgent.']
export const gentleWord = (d: string) => GENTLE[+d.slice(8) % GENTLE.length]
