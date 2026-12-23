import type { Demo, Pose, Prop } from '../ui/Body'

export const GROUPS = ['Warm-up', 'Walking and cardio', 'Lower body', 'Upper body', 'Core', 'Full body', 'Mobility', 'Stretching', 'Recovery'] as const
export type Group = (typeof GROUPS)[number]
export interface Exercise {
  id: string; name: string; group: Group; demo: Demo
  start: string; steps: string[]; breath: string; muscles: string[]
  /** Beginner dose. `hold` is seconds; `side` means each side. */
  dose: { sets: number; reps?: number; hold?: number; side?: boolean; rest: number }
  mistakes: string[]; safety: string; easier: string; harder: string
  /** `guide` marks a written, illustrated guide rather than a video. */
  video?: { url: string; by: string; note?: string; guide?: boolean }
  equip?: string; gentle?: boolean
}

/* ---- shared poses ---- */
const G = 154
const stand = (o: Partial<Pose> = {}): Pose => ({ at: ['foot', 108, G], t: -90, a: [92, 88], l: [90, 90, 0], ...o })
const front = (o: Partial<Pose> = {}): Pose => ({ at: ['hip', 110, 79], t: -90, a: [98, 94], b: [82, 86], l: [91, 90, 160], m: [89, 90, 20], ...o })
const supine = (o: Partial<Pose> = {}): Pose => ({ at: ['hip', 108, 150], t: 180, a: [6, 0], l: [-60, 77, 0], ...o })
const quad = (o: Partial<Pose> = {}): Pose => ({ at: ['knee', 82, G], t: -13, n: 0, a: [90, 90], l: [90, 180, 170], ...o })
const mir = (a: number[]) => a.map(x => 180 - x)
const mat: Prop[] = [['mat']]
const NHS = (note: string) => ({ url: 'https://www.nhs.uk/live-well/exercise/strength-and-flex-exercise-plan-how-to-videos/', by: 'NHS', note })
const MAYO = (path: string) => ({ url: `https://www.mayoclinic.org/healthy-lifestyle/${path}`, by: 'Mayo Clinic' })
const JO = (id: string) => ({ url: `https://www.youtube.com/watch?v=${id}`, by: 'AskDoctorJo, physical therapist' })

export const EXERCISES: Exercise[] = [
  /* ================= warm-up ================= */
  {
    id: 'march', name: 'March on the spot', group: 'Warm-up',
    demo: { poses: [stand({ a: [120, 60], b: [55, 5], m: [15, 95, 5] }), stand({ at: ['footM', 108, G], a: [55, 5], b: [120, 60], l: [15, 95, 5], m: [90, 90, 0] })], hi: ['thigh', 'hip'], labels: ['One knee', 'Other knee'], speed: 2 },
    start: 'Stand tall with your feet hip-width apart and your shoulders relaxed. Keep a wall or chair nearby if you would like the support.',
    steps: ['Lift one knee to a comfortable height, no higher than your hip.', 'Swing the opposite arm forward gently.', 'Lower the foot softly and change sides.', 'Find an easy rhythm you could keep while talking.'],
    breath: 'Breathe naturally. You should be able to speak in full sentences.', muscles: ['Hip flexors', 'Thighs', 'Calves', 'Core'],
    dose: { sets: 1, hold: 60, rest: 15 }, mistakes: ['Leaning back as the knee lifts', 'Landing heavily on the feet', 'Holding tension in the shoulders'],
    safety: 'Slow down if you become breathless or lightheaded. Wear shoes on a slippery floor.', easier: 'Lift only the heels, keeping your toes on the floor, or march while seated.', harder: 'Raise the knees a little higher and pump the arms.',
    video: { url: 'https://www.nhs.uk/live-well/exercise/how-to-warm-up-before-exercising/', by: 'NHS', note: 'Part of the NHS warm-up routine' }, gentle: true,
  },
  {
    id: 'shoulder-rolls', name: 'Shoulder rolls', group: 'Warm-up',
    demo: { view: 'front', poses: [front(), front({ t: -90, a: [112, 92], b: [68, 88] })], hi: ['shoulder', 'neck'], labels: ['Relaxed', 'Lift and roll back'], speed: 2.6 },
    start: 'Stand or sit tall, with your arms resting at your sides.', steps: ['Lift both shoulders gently towards your ears.', 'Draw them back, as if tucking your shoulder blades into your back pockets.', 'Let them slide down slowly.', 'After half the repetitions, roll forwards instead.'],
    breath: 'Breathe in as the shoulders rise, and out as they roll down.', muscles: ['Upper back', 'Shoulders', 'Neck'], dose: { sets: 1, reps: 10, rest: 10 },
    mistakes: ['Rushing the circle', 'Pushing the chin forward'], safety: 'Make the circle smaller if you feel pinching.', easier: 'Roll one shoulder at a time.', harder: 'Hold for two seconds with the shoulder blades drawn back.',
    video: { url: 'https://www.nhs.uk/live-well/exercise/how-to-warm-up-before-exercising/', by: 'NHS', note: 'Part of the NHS warm-up routine' }, gentle: true,
  },
  {
    id: 'arm-circles', name: 'Arm circles', group: 'Warm-up',
    demo: { view: 'front', poses: [front({ a: [150, 150], b: [30, 30] }), front({ a: [215, 215], b: [-35, -35] })], hi: ['shoulder', 'upper'], labels: ['Low', 'High'], speed: 2.6 },
    start: 'Stand with your feet hip-width apart and your arms out to the sides, a little below shoulder height.', steps: ['Draw small, slow circles with your hands.', 'Let the circles grow as your shoulders warm.', 'Reverse direction halfway through.'],
    breath: 'Keep an even breath throughout.', muscles: ['Shoulders', 'Upper back'], dose: { sets: 1, reps: 12, rest: 10 }, mistakes: ['Shrugging the shoulders', 'Arching the lower back'],
    safety: 'Stay in a pain-free range, especially if you have had a shoulder injury.', easier: 'Bend your elbows and circle them instead.', harder: 'Make the circles slower and wider.', gentle: true,
  },
  {
    id: 'hip-circles', name: 'Hip circles', group: 'Warm-up',
    demo: { view: 'front', poses: [front({ at: ['foot', 97, G], t: -84, a: [140, 20], b: [40, 160], l: [84, 84, 160], m: [80, 84, 20] }), front({ at: ['foot', 97, G], t: -96, a: [140, 20], b: [40, 160], l: [100, 96, 160], m: [96, 96, 20] })], hi: ['hip'], labels: ['One side', 'Around to the other'], speed: 3 },
    start: 'Stand with your feet a little wider than your hips and your hands on your waist.', steps: ['Soften your knees.', 'Move your hips in a slow circle, as if tracing the rim of a bowl.', 'Complete half the repetitions, then change direction.'],
    breath: 'Breathe slowly and keep your jaw soft.', muscles: ['Hips', 'Lower back', 'Deep core'], dose: { sets: 1, reps: 10, rest: 10 }, mistakes: ['Locking the knees', 'Swinging the shoulders instead of the hips'],
    safety: 'Keep the circle small if your lower back is sensitive.', easier: 'Sway from side to side instead of circling.', harder: 'Slow each circle to a count of six.', gentle: true,
  },
  {
    id: 'ankle-circles', name: 'Ankle circles', group: 'Warm-up',
    demo: { poses: [stand({ at: ['footM', 104, G], m: [90, 90, 0], l: [62, 88, -25], a: [60, 20] }), stand({ at: ['footM', 104, G], m: [90, 90, 0], l: [62, 88, 50], a: [60, 20] })], props: [['wall', 158]], hi: ['shin'], labels: ['Toes up', 'Toes down'], speed: 2.6 },
    start: 'Stand on one leg with your fingertips on a wall, or sit on a chair.', steps: ['Lift one foot just off the floor.', 'Draw slow circles with your toes.', 'Reverse the direction, then change feet.'],
    breath: 'Breathe naturally.', muscles: ['Ankles', 'Calves', 'Shins'], dose: { sets: 1, reps: 8, side: true, rest: 10 }, mistakes: ['Moving the whole leg rather than the ankle', 'Gripping the standing knee straight'],
    safety: 'Use the wall. This is about your ankles, not your balance.', easier: 'Do it sitting down.', harder: 'Hover your fingers just off the wall to practise balance.', video: JO('mzTQGYGI0Ng'), gentle: true,
  },
  /* ================= cardio ================= */
  {
    id: 'easy-walk', name: 'Easy walk', group: 'Walking and cardio',
    demo: { poses: [stand({ a: [115, 95], b: [65, 45], l: [68, 78, -8], m: [108, 118, 35] }), stand({ at: ['footM', 124, G], a: [65, 45], b: [115, 95], l: [108, 118, 35], m: [68, 78, -8] })], hi: ['thigh', 'shin'], labels: ['Step', 'And step'], speed: 1.8 },
    start: 'Wear comfortable shoes. Stand tall, with your eyes on the way ahead rather than your feet.', steps: ['Start slower than you think you need to.', 'Land softly on your heel and roll through to your toes.', 'Let your arms swing on their own.', 'Slow down for the last two minutes.'],
    breath: 'You should be able to chat comfortably the whole way.', muscles: ['Whole body', 'Heart and lungs', 'Calves', 'Glutes'], dose: { sets: 1, hold: 600, rest: 0 }, mistakes: ['Starting too fast', 'Looking down at your phone', 'Taking very long steps'],
    safety: 'After a night shift, choose a familiar, well-lit route and skip it if you feel drowsy.', easier: 'Walk for five minutes, or walk indoors.', harder: 'Add five minutes, or choose a route with a gentle hill.', gentle: true,
  },
  {
    id: 'brisk-intervals', name: 'Brisk walking intervals', group: 'Walking and cardio',
    demo: { poses: [stand({ t: -86, a: [130, 60], b: [50, -30], l: [60, 74, -12], m: [112, 126, 42] }), stand({ at: ['footM', 128, G], t: -86, a: [50, -30], b: [130, 60], l: [112, 126, 42], m: [60, 74, -12] })], hi: ['thigh', 'shin', 'hip'], labels: ['Step', 'And step'], speed: 1.2 },
    start: 'Warm up with five minutes of easy walking.', steps: ['Walk briskly for one minute, bending your elbows and quickening your steps.', 'Return to an easy pace for two minutes.', 'Repeat.', 'Finish with a few minutes of slow walking.'],
    breath: 'During the brisk minute you can still talk, but not sing.', muscles: ['Heart and lungs', 'Glutes', 'Calves', 'Thighs'], dose: { sets: 4, hold: 60, rest: 120 }, mistakes: ['Turning the brisk minute into a sprint', 'Skipping the recovery'],
    safety: 'Keep this for well-rested days. Stop if you feel chest discomfort, dizziness or unusual breathlessness.', easier: 'Use 30 brisk seconds and two easy minutes.', harder: 'Shorten the easy part to 90 seconds.',
    video: { url: 'https://www.nhs.uk/live-well/exercise/aerobic-exercises/', by: 'NHS', note: 'Aerobic exercise videos for beginners' },
  },
  {
    id: 'side-steps', name: 'Side steps', group: 'Walking and cardio',
    demo: { view: 'front', poses: [front({ at: ['foot', 92, G], l: [91, 90, 160], m: [89, 90, 20], a: [120, 60], b: [60, 120] }), front({ at: ['foot', 72, G], l: [106, 98, 160], m: [74, 82, 20], a: [150, 150], b: [30, 30] })], hi: ['hip', 'thigh'], labels: ['Feet together', 'Step wide'], speed: 2.4 },
    start: 'Stand with your feet together and space on both sides.', steps: ['Soften your knees and step one foot out to the side.', 'Bring the other foot to meet it.', 'Take four steps one way, then four steps back.'],
    breath: 'Breathe in a steady rhythm with your steps.', muscles: ['Outer hips', 'Thighs', 'Heart and lungs'], dose: { sets: 2, hold: 40, rest: 30 }, mistakes: ['Dragging the second foot', 'Letting the knees fall inwards'],
    safety: 'Clear the floor of rugs and cables.', easier: 'Step and tap without travelling.', harder: 'Sit a little lower as you step.', video: { url: 'https://www.nhs.uk/conditions/nhs-fitness-studio/aerobics-for-beginners/?tabname=aerobic-exercise', by: 'NHS', note: 'Aerobics for beginners' },
  },
  {
    id: 'step-jack', name: 'Low-impact step jack', group: 'Walking and cardio',
    demo: { view: 'front', poses: [front({ at: ['footM', 118, G] }), front({ at: ['footM', 118, G], l: [110, 102, 165], m: [89, 90, 20], a: [215, 235], b: [-35, -55] })], hi: ['shoulder', 'hip', 'thigh'], labels: ['Together', 'Tap out, arms up'], speed: 2 },
    start: 'Stand tall with your feet together and your arms by your sides.', steps: ['Tap one foot out to the side as your arms sweep up.', 'Return to the centre.', 'Repeat on the other side.', 'Keep one foot on the floor at all times.'],
    breath: 'Breathe out as your arms rise.', muscles: ['Shoulders', 'Hips', 'Heart and lungs'], dose: { sets: 2, hold: 30, rest: 40 }, mistakes: ['Letting the ribs flare as the arms lift', 'Rushing'],
    safety: 'There is no jumping here. It is kinder to the knees and ankles.', easier: 'Keep your hands on your hips and only tap the feet.', harder: 'Bend the standing knee a little more.', video: { url: 'https://www.nhs.uk/conditions/nhs-fitness-studio/aerobics-for-beginners/?tabname=aerobic-exercise', by: 'NHS', note: 'Aerobics for beginners' },
  },
  /* ================= lower body ================= */
  {
    id: 'sit-to-stand', name: 'Sit to stand', group: 'Lower body',
    demo: { poses: [{ at: ['foot', 118, G], t: -62, a: [20, 5], l: [2, 98, 0] }, { at: ['foot', 118, G], t: -90, a: [80, 40], l: [90, 91, 0] }], props: [['chair', 48]], hi: ['thigh', 'hip'], labels: ['Lean forward', 'Stand tall'] },
    start: 'Sit near the front of a sturdy chair that will not slide. Place your feet hip-width apart, slightly behind your knees.', steps: ['Lean your chest forward until your nose is over your toes.', 'Press through your whole foot and stand up.', 'Pause and stand tall.', 'Reach your hips back and lower yourself for a slow count of three.'],
    breath: 'Breathe out as you stand, and in as you sit.', muscles: ['Thighs (quadriceps)', 'Glutes', 'Core'], dose: { sets: 2, reps: 8, rest: 60 }, mistakes: ['Dropping into the chair', 'Knees falling inwards', 'Pushing up with the hands from habit'],
    safety: 'Place the chair against a wall. Stop if you feel knee pain that is sharp or increasing.', easier: 'Use a higher seat, or push lightly with your hands.', harder: 'Take five seconds to sit down, or just brush the chair and stand again.', video: NHS('Find “Sit to stand” on the page'),
  },
  {
    id: 'squat', name: 'Bodyweight squat', group: 'Lower body',
    demo: { poses: [stand({ a: [80, 60] }), stand({ t: -52, n: -70, a: [5, 0], l: [14, 112, 0] })], hi: ['thigh', 'hip'], labels: ['Stand tall', 'Sit back'] },
    start: 'Stand with your feet a little wider than your hips and your toes turned out slightly.', steps: ['Reach your hips back as if finding a chair behind you.', 'Bend your knees in line with your toes.', 'Go only as low as feels steady.', 'Press the floor away to stand.'],
    breath: 'Breathe in on the way down, and out on the way up.', muscles: ['Thighs (quadriceps)', 'Glutes', 'Core'], dose: { sets: 2, reps: 8, rest: 60 }, mistakes: ['Heels lifting', 'Knees collapsing inwards', 'Rounding the back'],
    safety: 'Choose a depth that feels comfortable for your knees. Shallow is fine.', easier: 'Do sit to stand from a chair.', harder: 'Pause for two seconds at the bottom, or hold a bottle at your chest.', video: MAYO('fitness/multimedia/squat/vid-20084663'),
  },
  {
    id: 'bridge', name: 'Glute bridge', group: 'Lower body',
    demo: { poses: [{ at: ['foot', 130, G], t: 180, n: 180, a: [8, 2], l: [-60, 77, 0] }, { at: ['foot', 130, G], t: 155, n: 180, a: [18, 8], l: [-21, 82, 0] }], props: mat, hi: ['hip', 'thigh'], labels: ['Rest', 'Lift'] },
    start: 'Lie on your back with your knees bent, your feet flat and hip-width apart, and your arms by your sides.', steps: ['Press your feet into the floor.', 'Squeeze your glutes and lift your hips until your body forms a slope from shoulders to knees.', 'Pause for two seconds.', 'Lower slowly, one part of your back at a time.'],
    breath: 'Breathe out as you lift, and in as you lower.', muscles: ['Glutes', 'Hamstrings', 'Core'], dose: { sets: 2, reps: 10, rest: 45 }, mistakes: ['Arching the lower back at the top', 'Pushing through the toes', 'Letting the knees drift apart'],
    safety: 'If your hamstrings cramp, bring your feet closer. Stop if you feel back pain.', easier: 'Lift only halfway.', harder: 'Hold the top for five seconds, or march one foot at a time.', video: { url: 'https://www.youtube.com/watch?v=NXwR65L7I-s', by: 'SOS Physiotherapy' },
  },
  {
    id: 'calf-raise', name: 'Standing calf raise', group: 'Lower body',
    demo: { poses: [stand({ at: ['toe', 122, 155], a: [60, 10] }), stand({ at: ['toe', 122, 157], a: [55, 12], l: [90, 90, 52] })], props: [['wall', 172]], hi: ['shin'], labels: ['Heels down', 'Heels high'] },
    start: 'Stand with your feet hip-width apart, with your fingertips on a wall or a chair back.', steps: ['Rise slowly onto the balls of your feet.', 'Pause at the top.', 'Lower for a count of three until your heels touch.'],
    breath: 'Breathe out as you rise.', muscles: ['Calves', 'Ankles and feet'], dose: { sets: 2, reps: 10, rest: 45 }, mistakes: ['Rolling onto the outer edge of the foot', 'Dropping the heels'],
    safety: 'Keep a steady support within reach.', easier: 'Do it sitting down.', harder: 'Shift more weight to one leg.', video: { ...MAYO('fitness/multimedia/calf-raise/vid-20084681'), note: 'Shown with a dumbbell. You can do it without one' },
  },
  {
    id: 'split-squat', name: 'Supported split squat', group: 'Lower body',
    demo: { poses: [{ at: ['foot', 128, G], t: -90, a: [55, 15], l: [72, 90, 0], m: [112, 112, 55] }, { at: ['foot', 128, G], t: -88, a: [40, -10], l: [28, 95, 0], m: [97, 160, 75] }], props: [['wall', 178]], hi: ['thigh', 'hip'], labels: ['Tall', 'Lower'] },
    start: 'Stand side-on to a wall or chair for support. Take one long step back and stay on the ball of your back foot.', steps: ['Bend both knees and lower straight down.', 'Stop well before your back knee touches the floor.', 'Press through your front heel to rise.', 'Finish one side, then change.'],
    breath: 'Breathe in as you lower, and out as you rise.', muscles: ['Thighs', 'Glutes', 'Hip stabilisers'], dose: { sets: 2, reps: 6, side: true, rest: 60 }, mistakes: ['Feet in one line, like a tightrope', 'Leaning far forward', 'Pushing off the back foot'],
    safety: 'Keep the movement small if your knees complain. Hold on to your support.', easier: 'Lower only a few centimetres.', harder: 'Step back into the position each time, as a reverse lunge.', video: MAYO('fitness/multimedia/lunge/vid-20084662'),
  },
  {
    id: 'step-up', name: 'Low step-up', group: 'Lower body',
    demo: { poses: [{ at: ['foot', 140, 138], t: -84, a: [100, 60], l: [24, 100, 0], m: [92, 90, 0] }, { at: ['foot', 140, 138], t: -90, a: [80, 40], l: [90, 90, 0], m: [80, 90, 0] }], props: [['step', 122]], hi: ['thigh', 'hip'], labels: ['Foot on the step', 'Stand up'] },
    start: 'Stand facing a stable step about 10 to 20 cm high, with a rail or wall beside you.', steps: ['Place your whole foot on the step.', 'Lean forward slightly and press through that heel.', 'Stand up tall on the step.', 'Lower back down with control.'],
    breath: 'Breathe out as you step up.', muscles: ['Thighs', 'Glutes', 'Calves', 'Heart and lungs'], dose: { sets: 2, reps: 6, side: true, rest: 60 }, mistakes: ['Bouncing off the lower foot', 'Placing only the toes on the step'],
    safety: 'Check that the step cannot slide. Avoid this one when you are very tired.', easier: 'Use a lower step and hold the rail.', harder: 'Slow the lowering to three seconds.', video: MAYO('fitness/multimedia/step-up/vid-20084661'),
  },
  {
    id: 'clamshell', name: 'Clamshell', group: 'Lower body',
    demo: { poses: [{ at: ['hip', 104, 142], t: 180, n: 188, a: [22, 8], b: [190, 184], l: [8, 166, 172], m: [14, 168, 172] }, { at: ['hip', 104, 142], t: 180, n: 188, a: [22, 8], b: [190, 184], l: [-32, 136, 172], m: [14, 168, 172] }], props: [['mat'], ['cushion', 24, 146]], hi: ['hip', 'thigh'], labels: ['Knees together', 'Open'] },
    start: 'Lie on your side with your head supported, your knees bent and your heels in line with your hips.', steps: ['Keep your feet touching.', 'Lift your top knee, like a shell opening, without rolling your hips back.', 'Pause, then lower slowly.'],
    breath: 'Breathe out as the knee opens.', muscles: ['Side glutes', 'Deep hip rotators'], dose: { sets: 2, reps: 10, side: true, rest: 30 }, mistakes: ['Rolling the hips backwards', 'Lifting too high'],
    safety: 'You should feel this in the side of your hip, not in your back.', easier: 'Make the movement smaller.', harder: 'Hold the open position for five seconds.', video: { url: 'https://www.youtube.com/watch?v=7xZU6ejqD-Y', by: 'Katherine Coyner MD, orthopaedic surgeon' }, gentle: true,
  },
  {
    id: 'hip-abduction', name: 'Standing side leg raise', group: 'Lower body',
    demo: { view: 'front', poses: [front({ a: [118, 160], b: [82, 86] }), front({ a: [118, 160], b: [82, 86], m: [62, 62, 0] })], props: [['counter', 52, 92]], hi: ['hip', 'thigh'], labels: ['Stand tall', 'Lift to the side'] },
    start: 'Stand tall beside a counter or chair, holding it lightly.', steps: ['Shift your weight onto the leg nearest your support.', 'Lift the other leg out to the side, with your toes facing forward.', 'Pause, then lower without swinging.'],
    breath: 'Breathe out as you lift.', muscles: ['Side glutes', 'Hip stabilisers'], dose: { sets: 2, reps: 8, side: true, rest: 30 }, mistakes: ['Leaning the body away', 'Turning the toes upward'],
    safety: 'A small lift is enough. Keep hold of your support.', easier: 'Slide the foot along the floor.', harder: 'Hold each lift for three seconds.', video: JO('qBqKuEQl9sI'),
  },
  /* ================= upper body ================= */
  {
    id: 'wall-push-up', name: 'Wall push-up', group: 'Upper body',
    demo: { poses: [{ at: ['toe', 104, 158], t: -77, a: [4, 4], l: [103, 103, 35] }, { at: ['toe', 104, 158], t: -65, a: [78, -40], l: [115, 115, 45] }], props: [['wall', 176]], hi: ['upper', 'shoulder', 'torso'], labels: ['Arms long', 'Chest to the wall'] },
    start: 'Face a wall at arm’s length. Place your hands at chest height, slightly wider than your shoulders.', steps: ['Keep your body in one long line.', 'Bend your elbows and bring your chest towards the wall.', 'Pause, then press the wall away.'],
    breath: 'Breathe in as you lean in, and out as you press away.', muscles: ['Chest', 'Front of shoulders', 'Triceps', 'Core'], dose: { sets: 2, reps: 8, rest: 60 }, mistakes: ['Hips sagging or sticking out', 'Elbows flaring straight out', 'Shoulders creeping up'],
    safety: 'If your wrists are uncomfortable, turn your hands out slightly or use your fists.', easier: 'Stand closer to the wall.', harder: 'Move your feet further back, or progress to a counter.', video: NHS('Find “Standing press-up” on the page'),
  },
  {
    id: 'incline-push-up', name: 'Incline push-up', group: 'Upper body',
    demo: { poses: [{ at: ['toe', 48, 158], t: -37, a: [68, 68], l: [143, 143, 70] }, { at: ['toe', 48, 158], t: -27, a: [152, 50], l: [153, 153, 78] }], props: [['bench', 150]], hi: ['upper', 'shoulder', 'torso'], labels: ['Arms long', 'Lower'] },
    start: 'Place your hands on a sturdy counter, table or bench. Step your feet back until your body is a straight slope.', steps: ['Brace your middle gently.', 'Lower your chest towards the edge, with your elbows angled back.', 'Press back to straight arms.'],
    breath: 'Breathe in as you lower, and out as you press.', muscles: ['Chest', 'Shoulders', 'Triceps', 'Core'], dose: { sets: 2, reps: 6, rest: 75 }, mistakes: ['Letting the hips drop', 'Reaching with the chin'],
    safety: 'Test that the surface cannot tip or slide before you lean on it.', easier: 'Return to the wall.', harder: 'Choose a lower surface, then push-ups on your knees.', video: { ...MAYO('fitness/multimedia/modified-pushup/vid-20084674'), note: 'Modified push-up' },
  },
  {
    id: 'row', name: 'Bent-over row', group: 'Upper body', equip: 'Two water bottles or light dumbbells',
    demo: { poses: [stand({ t: -28, n: -20, a: [90, 90], l: [64, 100, 0] }), stand({ t: -28, n: -20, a: [172, 78], l: [64, 100, 0] })], props: [['bottles']], hi: ['back', 'upper'], labels: ['Arms long', 'Pull to the ribs'] },
    start: 'Hold a bottle in each hand. Soften your knees and hinge at your hips, keeping your back long.', steps: ['Let your arms hang below your shoulders.', 'Draw your elbows back towards your hips.', 'Squeeze your shoulder blades together.', 'Lower slowly.'],
    breath: 'Breathe out as you pull, and in as you lower.', muscles: ['Upper back', 'Back of shoulders', 'Biceps'], dose: { sets: 2, reps: 10, rest: 60 }, mistakes: ['Rounding the back', 'Shrugging', 'Swinging the weights'],
    safety: 'If your lower back tires, rest one hand on a chair and row with one arm at a time.', easier: 'Use empty hands and focus on the shoulder blades.', harder: 'Pause for two seconds at the top, or use fuller bottles.', video: MAYO('fitness/multimedia/bent-over-row/vid-20084680'),
  },
  {
    id: 'shoulder-press', name: 'Overhead press', group: 'Upper body', equip: 'Two water bottles or light dumbbells',
    demo: { view: 'front', poses: [front({ a: [125, -92], b: mir([125, -92]) }), front({ a: [-106, -86], b: mir([-106, -86]) })], props: [['bottles']], hi: ['shoulder', 'upper'], labels: ['At the shoulders', 'Press up'] },
    start: 'Stand or sit tall, with the bottles at shoulder height and your palms facing forward or inward.', steps: ['Draw your ribs down gently.', 'Press the bottles up until your arms are nearly straight.', 'Lower to your shoulders with control.'],
    breath: 'Breathe out as you press.', muscles: ['Shoulders', 'Triceps', 'Upper back'], dose: { sets: 2, reps: 8, rest: 60 }, mistakes: ['Arching the lower back', 'Locking the elbows hard'],
    safety: 'Avoid overhead work if it causes shoulder pain.', easier: 'Press one arm at a time, sitting down.', harder: 'Add a slow three-second lowering.',
  },
  {
    id: 'biceps-curl', name: 'Biceps curl', group: 'Upper body', equip: 'Two water bottles or light dumbbells',
    demo: { poses: [stand({ a: [92, 84] }), stand({ a: [90, -58] })], props: [['bottles']], hi: ['upper'], labels: ['Long arms', 'Curl'] },
    start: 'Stand tall with a bottle in each hand and your palms facing forward.', steps: ['Keep your elbows close to your ribs.', 'Bend your elbows to bring the bottles towards your shoulders.', 'Lower for a count of three.'],
    breath: 'Breathe out as you curl.', muscles: ['Biceps', 'Forearms'], dose: { sets: 2, reps: 10, rest: 45 }, mistakes: ['Swinging the body', 'Elbows drifting forward'], safety: 'Keep your wrists straight and relaxed.', easier: 'Curl one arm at a time.', harder: 'Hold halfway up for three seconds.',
  },
  {
    id: 'wall-slides', name: 'Wall slides', group: 'Upper body',
    demo: { view: 'front', poses: [front({ a: [170, -90], b: mir([170, -90]) }), front({ a: [-122, -84], b: mir([-122, -84]) })], hi: ['shoulder', 'upper', 'torso'], labels: ['Goalpost', 'Slide up'] },
    start: 'Stand with your back against a wall, your knees soft and your arms bent like a goalpost.', steps: ['Rest the backs of your arms on the wall as far as is comfortable.', 'Slide your hands upward.', 'Slide back down, drawing your shoulder blades gently together.'],
    breath: 'Breathe in as you slide up, and out as you return.', muscles: ['Upper back', 'Shoulders', 'Postural muscles'], dose: { sets: 2, reps: 8, rest: 45 }, mistakes: ['Lower back lifting off the wall', 'Forcing the hands flat'],
    safety: 'Stay below any point that pinches.', easier: 'Let your hands come away from the wall.', harder: 'Pause for three seconds at the lowest point.', gentle: true,
  },
  /* ================= core ================= */
  {
    id: 'heel-taps', name: 'Heel taps', group: 'Core',
    demo: { poses: [supine({ a: [6, 0], l: [-90, 2, -80], m: [-90, 2, -80] }), supine({ a: [6, 0], l: [-58, 78, 0], m: [-90, 2, -80] })], props: mat, hi: ['torso', 'hip'], labels: ['Tabletop', 'Tap one heel'] },
    start: 'Lie on your back with your knees above your hips and your shins level.', steps: ['Rest your lower back gently towards the floor.', 'Lower one foot until the heel taps the floor.', 'Bring it back and change sides.'],
    breath: 'Breathe out as the foot lowers.', muscles: ['Deep abdominals', 'Hip flexors'], dose: { sets: 2, reps: 6, side: true, rest: 45 }, mistakes: ['Lower back arching away', 'Holding the breath'],
    safety: 'Reduce the range if your back arches.', easier: 'Keep one foot on the floor and lift the other.', harder: 'Progress to the dead bug.', gentle: true,
  },
  {
    id: 'dead-bug', name: 'Dead bug', group: 'Core',
    demo: { poses: [supine({ a: [-90, -90], l: [-90, 2, -80], m: [-90, 2, -80] }), supine({ a: [-90, -90], b: [-150, -158], l: [-14, -12, -85], m: [-90, 2, -80] })], props: mat, hi: ['torso'], labels: ['Set', 'Reach away'] },
    start: 'Lie on your back with your arms pointing up and your knees above your hips.', steps: ['Draw your lower ribs down gently.', 'Lower one arm overhead as you stretch the opposite leg away.', 'Return to the centre and change sides.'],
    breath: 'Breathe out as you reach away, and in as you return.', muscles: ['Deep abdominals', 'Hip flexors', 'Shoulders'], dose: { sets: 2, reps: 6, side: true, rest: 45 }, mistakes: ['Lower back lifting', 'Moving too quickly'],
    safety: 'Keep the leg higher if your back lifts off the floor.', easier: 'Move only the legs, or do heel taps.', harder: 'Pause for three seconds with the arm and leg extended.', video: { url: 'https://www.acefitness.org/fitness-programs/exercises/dead-bug-exercise/', by: 'American Council on Exercise', guide: true },
  },
  {
    id: 'bird-dog', name: 'Bird dog', group: 'Core',
    demo: { poses: [quad(), quad({ at: ['knee', 82, G], b: [-14, -12], m: [184, 184, 100] })], props: mat, hi: ['back', 'hip', 'shoulder'], labels: ['Hands and knees', 'Reach long'] },
    start: 'Come onto your hands and knees, with your hands under your shoulders and your knees under your hips.', steps: ['Look at the floor to keep your neck long.', 'Slide one leg back and reach the opposite arm forward.', 'Pause, imagining a cup of tea balanced on your back.', 'Return with control and change sides.'],
    breath: 'Breathe out as you reach.', muscles: ['Back extensors', 'Glutes', 'Deep core', 'Shoulders'], dose: { sets: 2, reps: 6, side: true, rest: 45 }, mistakes: ['Hips rotating open', 'Lifting the leg too high', 'Sagging in the middle'],
    safety: 'Fold a towel under your knees if they are sore.', easier: 'Move only one arm or one leg at a time.', harder: 'Hold each reach for five seconds.', video: { url: 'https://www.youtube.com/watch?v=SlNTXO1fD9c', by: 'National University Hospital, Singapore' },
  },
  {
    id: 'knee-plank', name: 'Plank from the knees', group: 'Core',
    demo: { poses: [{ at: ['elbow', 146, 153], t: 10, n: 4, a: [90, 0], l: [116, 184, 172] }, { at: ['elbow', 146, 153], t: -18, n: -10, a: [90, 0], l: [162, 192, 175] }], props: mat, hi: ['torso', 'shoulder'], labels: ['Set up', 'One long line'] },
    start: 'Rest on your forearms, with your elbows under your shoulders and your knees on a mat.', steps: ['Walk your knees back until your body is a straight line from head to knees.', 'Tighten your middle and glutes gently.', 'Hold and keep breathing.'],
    breath: 'Take slow, steady breaths. Rest if you catch yourself holding your breath.', muscles: ['Abdominals', 'Shoulders', 'Glutes'], dose: { sets: 2, hold: 15, rest: 45 }, mistakes: ['Hips sagging', 'Hips lifted high', 'Dropping the head'],
    safety: 'Stop if you feel this in your lower back.', easier: 'Do the plank with your hands on a wall or counter.', harder: 'Straighten your legs and hold on your toes.', video: { ...JO('DoYPuzccR-M'), note: 'Includes different levels' },
  },
  {
    id: 'side-plank', name: 'Side plank from the knees', group: 'Core',
    demo: { poses: [{ at: ['elbow', 140, 152], t: -31, n: -34, a: [150, 160], b: [90, 8], l: [178, 184, 175] }, { at: ['elbow', 140, 152], t: -17, n: -20, a: [150, 160], b: [90, 8], l: [163, 186, 175] }].map((p, i) => ({ ...p, at: ['sh', 140, 127 + i * 0] as [any, number, number] })) as [Pose, Pose], props: mat, hi: ['torso', 'hip'], labels: ['Resting', 'Lift the hips'] },
    start: 'Lie on your side with your knees bent and your elbow under your shoulder.', steps: ['Press through your forearm.', 'Lift your hips until your body is straight from head to knees.', 'Hold, then lower with control and change sides.'],
    breath: 'Keep breathing evenly.', muscles: ['Side abdominals', 'Hip stabilisers', 'Shoulder'], dose: { sets: 2, hold: 10, side: true, rest: 45 }, mistakes: ['Shoulder sinking', 'Rolling forward'],
    safety: 'Leave this out if it hurts your shoulder.', easier: 'Lift and lower without holding.', harder: 'Straighten your top leg, then both legs.', video: JO('9dNL_mtObGQ'),
  },
  /* ================= full body ================= */
  {
    id: 'hip-hinge', name: 'Hip hinge', group: 'Full body',
    demo: { poses: [stand({ a: [150, 30] }), stand({ t: -22, n: -18, a: [150, 60], l: [68, 98, 0] })], hi: ['back', 'hip', 'thigh'], labels: ['Stand tall', 'Fold at the hips'] },
    start: 'Stand with your feet hip-width apart and your hands on your hips.', steps: ['Soften your knees.', 'Push your hips back, as if closing a drawer behind you.', 'Keep your back long as your chest lowers.', 'Squeeze your glutes to stand up.'],
    breath: 'Breathe in as you fold, and out as you stand.', muscles: ['Hamstrings', 'Glutes', 'Back extensors'], dose: { sets: 2, reps: 10, rest: 45 }, mistakes: ['Rounding the back', 'Turning it into a squat'],
    safety: 'This is the safest pattern for lifting, at home and at work. Keep it small until it feels natural.', easier: 'Stand just in front of a wall and tap it with your hips.', harder: 'Hold two bottles in front of your thighs.',
  },
  {
    id: 'squat-press', name: 'Squat to press', group: 'Full body', equip: 'Two water bottles or light dumbbells',
    demo: { poses: [stand({ t: -56, n: -70, a: [35, -70], l: [22, 110, 0] }), stand({ a: [-84, -88] })], props: [['bottles']], hi: ['thigh', 'hip', 'shoulder'], labels: ['Squat', 'Stand and press'] },
    start: 'Hold the bottles at your shoulders, with your feet slightly wider than your hips.', steps: ['Lower into a comfortable squat.', 'Stand up with control.', 'As you reach the top, press the bottles overhead.', 'Bring them back to your shoulders before the next squat.'],
    breath: 'Breathe in as you squat, and out as you stand and press.', muscles: ['Thighs', 'Glutes', 'Shoulders', 'Core'], dose: { sets: 2, reps: 8, rest: 75 }, mistakes: ['Rushing', 'Arching the back at the top'],
    safety: 'This raises your heart rate. Rest whenever you need to.', easier: 'Leave out the bottles, or squat to a chair.', harder: 'Slow the lowering to three seconds.', video: { ...MAYO('fitness/multimedia/squat/vid-20084682'), note: 'Shows the squat with a dumbbell' },
  },
  {
    id: 'suitcase-carry', name: 'Suitcase carry', group: 'Full body', equip: 'A bag or a large water bottle',
    demo: { poses: [stand({ a: [92, 88], b: [80, 70], l: [70, 80, -6], m: [106, 116, 32] }), stand({ at: ['footM', 122, G], a: [92, 88], b: [100, 85], l: [106, 116, 32], m: [70, 80, -6] })], props: [['bottles']], hi: ['torso', 'shoulder', 'fore'], labels: ['Walk tall', 'And step'], speed: 2.4 },
    start: 'Hold a bag or bottle in one hand, like a small suitcase.', steps: ['Stand tall and level your shoulders.', 'Walk slowly without leaning.', 'Turn around, change hands and walk back.'],
    breath: 'Breathe steadily.', muscles: ['Side abdominals', 'Grip', 'Shoulders', 'Hips'], dose: { sets: 2, hold: 30, side: true, rest: 45 }, mistakes: ['Leaning towards or away from the weight', 'Shrugging'], safety: 'Lift the bag from the floor with a hip hinge.', easier: 'Use a lighter bag and shorter walks.', harder: 'Use a heavier bag, or walk for longer.',
  },
  {
    id: 'step-back-reach', name: 'Step back and reach', group: 'Full body',
    demo: { poses: [stand({ a: [92, 88] }), stand({ at: ['foot', 112, G], t: -88, a: [-78, -84], l: [66, 92, 0], m: [118, 122, 58] })], hi: ['hip', 'thigh', 'shoulder'], labels: ['Stand', 'Step back, reach up'], speed: 2.8 },
    start: 'Stand tall with your feet hip-width apart.', steps: ['Step one foot back onto its ball.', 'Reach both arms up at the same time.', 'Return to standing and change sides.', 'Keep a smooth, easy rhythm.'],
    breath: 'Breathe in as you reach, and out as you return.', muscles: ['Hips', 'Glutes', 'Shoulders', 'Heart and lungs'], dose: { sets: 2, reps: 8, side: true, rest: 45 }, mistakes: ['Arching the back', 'Stepping back in a straight line behind the front foot'], safety: 'Stand near a wall if your balance is unsteady.', easier: 'Reach to shoulder height only.', harder: 'Bend both knees a little as you step back.',
  },
  /* ================= mobility ================= */
  {
    id: 'cat-cow', name: 'Cat and cow', group: 'Mobility',
    demo: { poses: [quad({ c: -7, n: -32 }), quad({ c: 10, n: 42 })], props: mat, hi: ['back'], labels: ['Cow', 'Cat'], speed: 5 },
    start: 'Come onto your hands and knees, with a towel under your knees if you like.', steps: ['Let your belly soften down and look slightly forward.', 'Then press the floor away and round your back up to the ceiling.', 'Move slowly between the two.'],
    breath: 'Breathe in for cow, and out for cat.', muscles: ['Spine', 'Upper back', 'Abdominals'], dose: { sets: 1, reps: 8, rest: 15 }, mistakes: ['Forcing the neck back', 'Moving only the lower back'], safety: 'Move in a comfortable range.', easier: 'Do it sitting on a chair, with your hands on your knees.', harder: 'Pause for one full breath in each position.',
    video: { url: 'https://www.acefitness.org/resources/everyone/exercise-library/15/cat-cow/', by: 'American Council on Exercise', guide: true }, gentle: true,
  },
  {
    id: 'open-book', name: 'Open book', group: 'Mobility',
    demo: { poses: [{ at: ['hip', 108, 142], t: 180, n: 184, a: [-8, -6], b: [4, 4], l: [0, 95, 20], m: [4, 98, 20] }, { at: ['hip', 108, 142], t: 180, n: 184, a: [-150, -170], b: [4, 4], l: [0, 95, 20], m: [4, 98, 20] }].map(p => ({ ...p, l: [2, 166, 172], m: [8, 168, 172], at: ['hip', 108, 144] as [any, number, number] })) as [Pose, Pose], props: [['mat'], ['cushion', 26, 148]], hi: ['back', 'shoulder'], labels: ['Hands together', 'Open the arm'], speed: 5 },
    start: 'Lie on your side with your knees bent and your arms straight in front, palms together.', steps: ['Lift your top arm and open it like the cover of a book.', 'Let your eyes and chest follow your hand.', 'Keep your knees together.', 'Return slowly.'],
    breath: 'Breathe out as you open. Take one slow breath there.', muscles: ['Upper back', 'Chest', 'Shoulders'], dose: { sets: 1, reps: 6, side: true, rest: 15 }, mistakes: ['Letting the knees slide apart', 'Forcing the hand to the floor'], safety: 'Only go as far as your chest allows.', easier: 'Place your hand on your ribs and turn from there.', harder: 'Stay open for three breaths.', video: { url: 'https://www.youtube.com/watch?v=peeW19ofFUg', by: 'Elite Performance Institute', note: 'Thoracic rotation, open book' }, gentle: true,
  },
  {
    id: 'pelvic-tilt', name: 'Pelvic tilt', group: 'Mobility',
    demo: { poses: [supine({ c: 4 }), supine({ c: -1, at: ['hip', 107, 148] })], props: mat, hi: ['torso'], labels: ['Neutral', 'Press down'], speed: 4 },
    start: 'Lie on your back with your knees bent and your feet flat.', steps: ['Notice the small space under your lower back.', 'Tighten your lower belly gently and press your back towards the floor.', 'Release slowly.'], breath: 'Breathe out as you press, and in as you release.', muscles: ['Deep abdominals', 'Lower back'], dose: { sets: 1, reps: 10, rest: 15 },
    mistakes: ['Lifting the hips', 'Pushing hard with the legs'], safety: 'The movement is small and should be comfortable.', easier: 'Rest your hands on your hips to feel the movement.', harder: 'Hold each press for five seconds.', gentle: true,
  },
  {
    id: 'hip-flexor-rock', name: 'Half-kneeling hip rock', group: 'Mobility',
    demo: { poses: [{ at: ['foot', 140, G], t: -90, a: [70, 20], l: [5, 90, 0], m: [92, 180, 170] }, { at: ['foot', 140, G], t: -90, a: [60, 20], l: [18, 108, 0], m: [116, 181, 170] }], props: mat, hi: ['hip'], labels: ['Tall', 'Rock forward'], speed: 4 },
    start: 'Kneel on one knee with the other foot in front. Pad the kneeling knee.', steps: ['Tuck your hips under slightly.', 'Rock forward until you feel a stretch at the front of the kneeling hip.', 'Ease back and repeat.'], breath: 'Breathe out as you rock forward.', muscles: ['Hip flexors', 'Front of thighs'], dose: { sets: 1, reps: 8, side: true, rest: 15 },
    mistakes: ['Arching the lower back', 'Leaning the chest forward'], safety: 'Hold a chair for balance. Skip kneeling if it hurts.', easier: 'Do it standing, with one foot stepped back.', harder: 'Raise the arm on the kneeling side.', video: JO('tsGPYSQbZx4'), gentle: true,
  },
  {
    id: 'ankle-rock', name: 'Ankle rock at the wall', group: 'Mobility',
    demo: { poses: [{ at: ['foot', 146, G], t: -88, a: [20, -25], l: [62, 92, 0], m: [104, 106, 20] }, { at: ['foot', 146, G], t: -86, a: [50, -50], l: [50, 114, 0], m: [112, 116, 35] }], props: [['wall', 182]], hi: ['shin'], labels: ['Set', 'Knee forward'], speed: 3.4 },
    start: 'Face a wall with one foot a few centimetres away and your hands on the wall.', steps: ['Keep your front heel down.', 'Glide your knee forward over your toes towards the wall.', 'Return and repeat.'], breath: 'Breathe naturally.', muscles: ['Ankles', 'Calves'], dose: { sets: 1, reps: 10, side: true, rest: 15 },
    mistakes: ['Heel lifting', 'Knee drifting inwards'], safety: 'A gentle stretch is fine. Pinching at the front of the ankle is not.', easier: 'Move your foot closer to the wall.', harder: 'Move your foot a little further away.', gentle: true,
  },
  /* ================= stretching ================= */
  {
    id: 'calf-stretch', name: 'Calf stretch', group: 'Stretching',
    demo: { poses: [{ at: ['foot', 128, G], t: -80, a: [10, -10], l: [68, 90, 0], m: [112, 112, 8] }, { at: ['foot', 128, G], t: -72, a: [20, -14], l: [38, 100, 0], m: [120, 122, 10] }], props: [['wall', 182]], hi: ['shin'], labels: ['Set', 'Lean in'], speed: 6 },
    start: 'Face a wall with your hands on it, one foot forward and one foot back.', steps: ['Keep your back heel on the floor and that knee straight.', 'Bend your front knee and lean in.', 'Hold where you feel a gentle pull in the back calf.'], breath: 'Breathe slowly, softening as you breathe out.', muscles: ['Calves'], dose: { sets: 1, hold: 25, side: true, rest: 10 },
    mistakes: ['Back heel lifting', 'Back foot turned out', 'Bouncing'], safety: 'Stretching should feel mild, never sharp.', easier: 'Shorten your stance.', harder: 'Repeat with the back knee bent slightly to reach the lower calf.', video: NHS('Find “Calf stretch” on the page'), gentle: true,
  },
  {
    id: 'quad-stretch', name: 'Standing thigh stretch', group: 'Stretching',
    demo: { poses: [stand({ at: ['footM', 108, G], m: [90, 90, 0], l: [90, 90, 0], b: [40, -20], a: [100, 90] }), stand({ at: ['footM', 108, G], m: [90, 90, 0], l: [92, 232, 200], b: [40, -20], a: [128, 100] })], props: [['wall', 162]], hi: ['thigh'], labels: ['Stand by a wall', 'Hold the ankle'], speed: 6 },
    start: 'Stand near a wall with one hand resting on it.', steps: ['Bend one knee and hold your ankle or trouser leg behind you.', 'Keep your knees side by side.', 'Tuck your hips under slightly and hold.'], breath: 'Breathe slowly and evenly.', muscles: ['Front of thighs', 'Hip flexors'], dose: { sets: 1, hold: 25, side: true, rest: 10 },
    mistakes: ['Arching the back', 'Pulling the knee outwards'], safety: 'If your knee is uncomfortable, bend it less.', easier: 'Loop a towel around your ankle, or lie on your side.', harder: 'Stand a little taller and squeeze your glute.', video: NHS('Find “Thigh stretch” on the page'), gentle: true,
  },
  {
    id: 'hamstring-stretch', name: 'Hamstring stretch with a towel', group: 'Stretching', equip: 'A towel or scarf',
    demo: { poses: [supine({ a: [-35, -25], l: [-60, 50, -40], m: [-60, 77, 0] }), supine({ a: [-50, -40], l: [-72, -66, -150], m: [-60, 77, 0] })], props: [['mat'], ['towel']], hi: ['thigh'], labels: ['Loop the towel', 'Lengthen the leg'], speed: 6 },
    start: 'Lie on your back with one knee bent. Loop a towel around the other foot.', steps: ['Raise the leg with the knee slightly bent.', 'Straighten it only until you feel a mild stretch behind the thigh.', 'Hold, keeping your shoulders on the floor.'], breath: 'Breathe out and let the leg feel heavy.', muscles: ['Hamstrings', 'Calves'], dose: { sets: 1, hold: 25, side: true, rest: 10 },
    mistakes: ['Locking the knee', 'Pulling hard with the arms'], safety: 'Ease off if you feel tingling behind the knee.', easier: 'Keep more bend in the knee.', harder: 'Straighten the resting leg along the floor.', video: JO('Il1L75v6gq0'), gentle: true,
  },
  {
    id: 'chest-stretch', name: 'Chest stretch', group: 'Stretching',
    demo: { view: 'front', poses: [front({ a: [170, -90], b: mir([170, -90]) }), front({ a: [186, -100], b: mir([186, -100]) })], props: [['wall', 58, -1], ['wall', 162]], hi: ['shoulder', 'torso'], labels: ['Arms on the frame', 'Step through'], speed: 6 },
    start: 'Stand in a doorway with your forearms on the frame and your elbows near shoulder height.', steps: ['Step one foot forward.', 'Lean gently until your chest opens.', 'Hold with your ribs relaxed.'], breath: 'Take slow breaths into the front of your chest.', muscles: ['Chest', 'Front of shoulders'], dose: { sets: 1, hold: 25, rest: 10 },
    mistakes: ['Arching the lower back', 'Elbows too high'], safety: 'Lower your elbows if your shoulders pinch.', easier: 'Stretch one side at a time.', harder: 'Raise your elbows a few centimetres.', video: NHS('Find “Chest stretch” on the page'), gentle: true,
  },
  {
    id: 'upper-back-stretch', name: 'Upper back stretch', group: 'Stretching',
    demo: { poses: [stand({ a: [40, 10] }), stand({ c: 6, n: -40, a: [5, 2], t: -88 })], hi: ['back', 'shoulder'], labels: ['Clasp hands', 'Reach and round'], speed: 6 },
    start: 'Stand or sit tall and clasp your hands in front of you at chest height.', steps: ['Press your hands away from you.', 'Let your upper back round and your head lower slightly.', 'Hold and feel your shoulder blades spread.'], breath: 'Breathe into the space between your shoulder blades.', muscles: ['Upper back', 'Back of shoulders'], dose: { sets: 1, hold: 20, rest: 10 },
    mistakes: ['Collapsing the lower back', 'Lifting the shoulders'], safety: 'A good one for a quiet moment on shift.', easier: 'Hug yourself instead.', harder: 'Turn slightly to each side.', video: NHS('Find “Upper back stretch” on the page'), gentle: true,
  },
  {
    id: 'figure-four', name: 'Figure four stretch', group: 'Stretching',
    demo: { poses: [supine({ a: [-10, 0], l: [-38, 200, 200], m: [-60, 77, 0] }), supine({ a: [-28, -28], l: [-62, 192, 190], m: [-96, 20, -60] })], props: mat, hi: ['hip', 'thigh'], labels: ['Cross the ankle', 'Draw in'], speed: 6 },
    start: 'Lie on your back with your knees bent. Rest one ankle on the opposite thigh.', steps: ['Hold behind the thigh of the supporting leg.', 'Draw it towards you until you feel a stretch in the crossed hip.', 'Hold and relax your shoulders.'], breath: 'Breathe out as you draw the leg closer.', muscles: ['Glutes', 'Deep hip rotators'], dose: { sets: 1, hold: 25, side: true, rest: 10 },
    mistakes: ['Lifting the head and shoulders', 'Pressing on the knee'], safety: 'Keep the crossed foot flexed to protect your knee.', easier: 'Leave the lower foot on the floor.', harder: 'Draw the leg a little closer.', video: JO('2VE_NLcNMvQ'), gentle: true,
  },
  {
    id: 'childs-pose', name: 'Child’s pose', group: 'Stretching',
    demo: { poses: [quad(), { at: ['knee', 82, G], t: 12, n: 24, c: 5, a: [14, 4], l: [22, 180, 170] }], props: mat, hi: ['back', 'hip'], labels: ['Hands and knees', 'Sit back'], speed: 6 },
    start: 'Start on your hands and knees with your knees a comfortable width apart.', steps: ['Sit your hips back towards your heels.', 'Reach your arms forward and rest your forehead down.', 'Stay and soften.'], breath: 'Send slow breaths into your back.', muscles: ['Lower back', 'Hips', 'Shoulders'], dose: { sets: 1, hold: 40, rest: 10 },
    mistakes: ['Forcing the hips down', 'Tensing the shoulders'], safety: 'Place a cushion under your hips or chest if your knees are tight.', easier: 'Rest your head and arms on a chair seat.', harder: 'Walk both hands to one side for a side stretch.', video: JO('X-OGH5-gLUs'), gentle: true,
  },
  /* ================= recovery ================= */
  {
    id: 'belly-breathing', name: 'Belly breathing', group: 'Recovery',
    demo: { poses: [supine({ a: [30, -8] }), supine({ a: [30, -18], c: -4 })], props: [['mat'], ['cushion', 26, 148]], hi: ['torso'], labels: ['Breathe out', 'Breathe in'], speed: 8 },
    start: 'Lie down or sit comfortably, with one hand on your chest and one on your belly.', steps: ['Breathe in through your nose for about four seconds and let your belly rise.', 'Breathe out slowly for about six seconds.', 'Let your chest stay quiet.'], breath: 'Make the breath out longer than the breath in.', muscles: ['Diaphragm'], dose: { sets: 1, hold: 120, rest: 0 },
    mistakes: ['Taking very deep breaths too fast', 'Lifting the shoulders'], safety: 'If you feel lightheaded, return to normal breathing.', easier: 'Practise for one minute.', harder: 'Continue for five minutes before your daytime sleep.', video: { url: 'https://www.youtube.com/watch?v=_xQJ2O4b5TM', by: 'Nemours Children’s Health' }, gentle: true,
  },
  {
    id: 'legs-up-wall', name: 'Legs up the wall', group: 'Recovery',
    demo: { poses: [{ at: ['hip', 148, 150], t: 180, a: [20, 30], l: [-70, 60, -30] }, { at: ['hip', 154, 150], t: 180, a: [170, 175], l: [-84, -84, -170] }], props: [['mat'], ['wall', 170]], hi: ['shin', 'thigh'], labels: ['Sit close, lie back', 'Rest the legs'], speed: 8 },
    start: 'Sit sideways next to a wall, then lie back as you swing your legs up.', steps: ['Rest your legs on the wall with your knees soft.', 'Let your arms relax.', 'Stay for a few quiet minutes.', 'Bend your knees and roll to one side to get up.'], breath: 'Breathe slowly and naturally.', muscles: ['Whole-body rest', 'Tired legs'], dose: { sets: 1, hold: 180, rest: 0 },
    mistakes: ['Forcing the legs straight', 'Getting up quickly'], safety: 'Skip this if you have glaucoma, uncontrolled high blood pressure or a clot in your leg. Get up slowly.', easier: 'Rest your calves on a chair seat.', harder: 'There is no harder version. Rest is the point.', gentle: true,
  },
  {
    id: 'trunk-rotation', name: 'Lying trunk rotation', group: 'Recovery',
    demo: { poses: [supine({ a: [-20, -10] }), supine({ a: [-20, -10], l: [-34, 60, 0], m: [-66, 74, 0] })], props: mat, hi: ['torso', 'hip'], labels: ['Knees together', 'Lower to one side'], speed: 5 },
    start: 'Lie on your back with your knees bent and your arms out to the sides.', steps: ['Keep your knees together.', 'Lower them slowly to one side.', 'Pause, return to the centre and change sides.'], breath: 'Breathe out as your knees lower.', muscles: ['Lower back', 'Side abdominals', 'Hips'], dose: { sets: 1, reps: 6, side: true, rest: 10 },
    mistakes: ['Letting the opposite shoulder lift', 'Dropping the knees'], safety: 'Move within a comfortable range.', easier: 'Make the movement small.', harder: 'Stay on each side for three breaths.', video: JO('PX_tIQQIWu0'), gentle: true,
  },
  {
    id: 'knee-to-chest', name: 'Knee to chest', group: 'Recovery',
    demo: { poses: [supine(), supine({ a: [-34, -34], l: [-118, 24, -20], m: [-60, 77, 0] })], props: mat, hi: ['back', 'hip'], labels: ['Rest', 'Hug one knee'], speed: 5 },
    start: 'Lie on your back with both knees bent.', steps: ['Hold behind one thigh.', 'Draw the knee gently towards your chest.', 'Hold, then change sides.'], breath: 'Breathe out as you draw the knee in.', muscles: ['Lower back', 'Glutes'], dose: { sets: 1, hold: 20, side: true, rest: 10 }, mistakes: ['Pulling hard', 'Lifting the head'], safety: 'Hold behind the thigh rather than on the knee.', easier: 'Use a towel behind your thigh.', harder: 'Straighten the other leg along the floor.', video: JO('Yd9wY25koVk'), gentle: true,
  },
  {
    id: 'neck-release', name: 'Neck release', group: 'Recovery',
    demo: { view: 'front', poses: [front(), front({ n: -68 })], hi: ['neck', 'shoulder'], labels: ['Tall', 'Ear to shoulder'], speed: 6 },
    start: 'Sit or stand tall with your shoulders relaxed.', steps: ['Tilt one ear towards your shoulder.', 'Let the opposite shoulder grow heavy.', 'Hold, return to the centre and change sides.'], breath: 'Breathe slowly.', muscles: ['Side of the neck', 'Upper shoulders'], dose: { sets: 1, hold: 20, side: true, rest: 10 }, mistakes: ['Lifting the shoulder to the ear', 'Pulling on the head'], safety: 'Never roll your head in full circles. Stop if you feel dizzy or have tingling in your arm.', easier: 'Rest your head against a high-backed chair.', harder: 'Look down slightly to change the angle.', video: MAYO('adult-health/multimedia/neck-stretches/vid-20084697'), gentle: true,
  },
]
export const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e])) as Record<string, Exercise>
export const YT = (u?: string) => u?.match(/youtube\.com\/watch\?v=([\w-]{11})/)?.[1]
