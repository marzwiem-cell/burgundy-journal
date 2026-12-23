import type { Phase } from '../lib/cycle'
export const PHASES: Record<Phase, { when: string; hormones: string; body: string; common: string; mood: string; energy: string; symptoms: string; care: string; move: string; food: string }> = {
  Menstrual: {
    when: 'From the first day of bleeding, often for 2 to 7 days.',
    hormones: 'Oestrogen and progesterone are both low. Their fall at the end of the last cycle is what starts the bleed. Prostaglandins help the womb tighten.',
    body: 'The lining of the womb is shed. In the ovaries, a new group of follicles is already beginning to develop.',
    common: 'Some people barely notice these days. Others prefer to clear their diary.',
    mood: 'Many feel relief once bleeding starts. Pain or poor sleep can make anyone feel low.', energy: 'It may be lower, especially with pain or a heavy flow. It can also be entirely normal.',
    symptoms: 'Cramps, lower back ache, tiredness, headache or looser stools.', care: 'Warmth on the lower belly, comfortable clothes and earlier rest. If pain relief suits you, a pharmacist can advise.',
    move: 'Movement is safe if you feel up to it, and gentle activity eases cramps for some. Rest is just as valid.', food: 'Eat regularly and drink to thirst. Iron-rich foods, such as lentils, red meat and leafy greens, are useful if your periods are heavy.',
  },
  Follicular: {
    when: 'Strictly, from day 1 until ovulation. Here it means the days after bleeding ends. Its length varies the most between people and cycles.',
    hormones: 'Follicle-stimulating hormone helps follicles grow. The leading follicle makes more and more oestrogen.',
    body: 'The lining of the womb thickens again. Cervical fluid often becomes wetter and clearer as ovulation approaches.',
    common: 'Some people describe feeling lighter or more sociable. Others notice no change.',
    mood: 'Often steady, though sleep, work and life usually matter more than hormones.', energy: 'It may rise for some. After a run of night shifts, tiredness is just as likely.',
    symptoms: 'Usually few.', care: 'Keep to what already feels good. There is no need to do more because of a date.', move: 'Your usual sessions, at your usual level. Studies have not shown that everyone performs better in this phase.', food: 'Balanced, regular meals. No special diet is needed.',
  },
  Ovulation: {
    when: 'One event, usually about 10 to 16 days before the next period. The dates shown are only an estimate.',
    hormones: 'High oestrogen triggers a surge of luteinising hormone, and the ovary releases an egg roughly a day or a day and a half later.',
    body: 'The egg survives for up to about 24 hours. Body temperature rises slightly afterwards.',
    common: 'Many people never notice it. Not every cycle includes ovulation, and a calendar cannot confirm it.',
    mood: 'No single pattern. Some feel more outgoing, some do not.', energy: 'Varies from person to person.', symptoms: 'Slippery, clear cervical fluid, a one-sided twinge or light spotting.',
    care: 'Notice what is usual for you. Strong or lasting pain deserves a medical opinion.', move: 'Continue as normal, with a proper warm-up.', food: 'Nothing special is needed. Drink to thirst.',
  },
  Luteal: {
    when: 'From ovulation until the next period, commonly 10 to 16 days.',
    hormones: 'The empty follicle becomes the corpus luteum and makes progesterone, with some oestrogen. If there is no pregnancy, both fall.',
    body: 'The lining of the womb is prepared and then becomes ready to shed. Resting temperature stays slightly higher.',
    common: 'Some people have premenstrual symptoms in the last days. Many have mild ones, and some have none.',
    mood: 'Irritability, tearfulness or worry can appear before a period. If this is severe or disrupts your life, please talk to a doctor. Effective help exists.', energy: 'It may dip towards the end, or stay the same.',
    symptoms: 'Bloating, breast tenderness, spots, headaches, or changes in appetite and sleep.', care: 'Extra kindness, simpler plans where possible, and a dark, cool room for sleep.', move: 'Whatever feels right. Heat can feel harder to tolerate, so take breaks and drink.', food: 'A larger appetite is common. Regular meals with fibre and protein help some people feel steadier.',
  },
}
