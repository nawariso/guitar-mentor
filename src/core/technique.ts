export type TechniqueKind = 'strumming' | 'plucking'
export type TechniqueMotion = {
  count: string
  motion?: 'down' | 'up' | 'rest'
  finger?: 'P' | 'i' | 'm' | 'a'
  string?: string
}
export type TechniqueStep = {
  id: string
  title: string
  body: string
  cue: string
  pattern?: TechniqueMotion[]
  tempo?: number
}
export type TechniqueCourse = {
  title: string
  label: string
  description: string
  steps: TechniqueStep[]
}

export const techniqueCourses: Record<TechniqueKind, TechniqueCourse> = {
  strumming: {
    title: 'Strumming basics',
    label: 'Strumming',
    description: 'Learn a relaxed pick grip, a loose pendulum motion, and your first useful rhythm.',
    steps: [
      {
        id: 'hold-pick',
        title: 'Hold the pick without squeezing',
        body: 'Rest the pick on the side of your index finger, place your thumb on top, and leave only 3–5 mm of the tip showing.',
        cue: 'Check: your thumb stays soft and your shoulder stays down.',
      },
      {
        id: 'air-motion',
        title: 'Build the pendulum motion',
        body: 'Move your forearm from the elbow like a small pendulum. Let the wrist stay loose. Practice down and up without touching the strings.',
        cue: 'The hand keeps moving evenly—even when you do not hit the strings.',
      },
      {
        id: 'muted-downstrokes',
        title: 'Touch the strings safely',
        body: 'Lay your fretting hand lightly across all six strings so they cannot ring. Brush through the strings with four gentle downstrokes.',
        cue: 'Aim through the floor, not into the guitar. The pick should glide instead of getting stuck.',
        tempo: 60,
        pattern: [
          { count: '1', motion: 'down' }, { count: '2', motion: 'down' },
          { count: '3', motion: 'down' }, { count: '4', motion: 'down' },
        ],
      },
      {
        id: 'first-pattern',
        title: 'Your first song rhythm',
        body: 'Keep the down-up pendulum moving through eight subdivisions. Skip the strings on the dots; never stop the hand.',
        cue: 'Say “one and two and three and four and” while your arm keeps moving.',
        tempo: 56,
        pattern: [
          { count: '1', motion: 'down' }, { count: '&', motion: 'rest' },
          { count: '2', motion: 'down' }, { count: '&', motion: 'up' },
          { count: '3', motion: 'rest' }, { count: '&', motion: 'up' },
          { count: '4', motion: 'down' }, { count: '&', motion: 'up' },
        ],
      },
    ],
  },
  plucking: {
    title: 'Fingerpicking basics',
    label: 'Fingerpicking',
    description: 'Give each picking finger a home, make one clear note at a time, then play a calm repeating pattern.',
    steps: [
      {
        id: 'finger-map',
        title: 'Give every finger a job',
        body: 'P = thumb on the bass strings (E, A, D). i = index on G. m = middle on B. a = ring on the thin e string.',
        cue: 'Rest the fingertips near their home strings; keep the hand rounded and the wrist neutral.',
      },
      {
        id: 'thumb-release',
        title: 'Release one clear note',
        body: 'Place the thumb on the open A string. Push gently toward the floor and let it come to rest against the next string.',
        cue: 'Use a small movement. Loud is not the goal—clear and relaxed is.',
        tempo: 54,
        pattern: [{ count: '1', finger: 'P', string: 'A' }, { count: '2', finger: 'P', string: 'A' }, { count: '3', finger: 'P', string: 'A' }, { count: '4', finger: 'P', string: 'A' }],
      },
      {
        id: 'plant-fingers',
        title: 'Plant i, m, and a',
        body: 'Place i on G, m on B, and a on thin e. Pluck toward your palm one finger at a time, then return each finger home.',
        cue: 'The fingers curl inward; they do not pull up and away from the guitar.',
        tempo: 50,
        pattern: [{ count: '1', finger: 'i', string: 'G' }, { count: '2', finger: 'm', string: 'B' }, { count: '3', finger: 'a', string: 'e' }, { count: '4', finger: 'm', string: 'B' }],
      },
      {
        id: 'first-arpeggio',
        title: 'Your first six-note pattern',
        body: 'Hold Em and play one note per pulse. Keep unused fingers close to their home strings.',
        cue: 'Loop slowly: thumb, index, middle, ring, middle, index.',
        tempo: 52,
        pattern: [
          { count: '1', finger: 'P', string: 'E' }, { count: '2', finger: 'i', string: 'G' },
          { count: '3', finger: 'm', string: 'B' }, { count: '4', finger: 'a', string: 'e' },
          { count: '5', finger: 'm', string: 'B' }, { count: '6', finger: 'i', string: 'G' },
        ],
      },
    ],
  },
}

export function advancePattern(current: number, length: number) {
  if (length <= 0) return 0
  return (current + 1) % length
}
