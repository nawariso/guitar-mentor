export type Chord = {
  name: string
  frets: number[]
  fingers: number[]
  difficulty: 'Starter' | 'Growing'
  tip: string
}

export type SongLine = { chords: string[]; lyric: string }
export type Song = {
  id: string
  title: string
  subtitle: string
  source: string
  chords: string[]
  bpm: number
  level: number
  color: string
  lines: SongLine[]
}

export const chords: Chord[] = [
  { name: 'Em', frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0], difficulty: 'Starter', tip: 'Let every string ring. Keep fingers close to fret 2.' },
  { name: 'G', frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3], difficulty: 'Starter', tip: 'Curl finger 1 so the open G string rings clearly.' },
  { name: 'C', frets: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0], difficulty: 'Starter', tip: 'Start your strum at string 5 and arch every finger.' },
  { name: 'D', frets: [-1, -1, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2], difficulty: 'Starter', tip: 'Strum only the four thinnest strings.' },
  { name: 'Am', frets: [-1, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0], difficulty: 'Growing', tip: 'This is the C shape with finger 3 moved one string.' },
  { name: 'Dm', frets: [-1, -1, 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1], difficulty: 'Growing', tip: 'Use the tip of finger 1 on the thinnest string.' },
]

export const songs: Song[] = [
  {
    id: 'amazing-grace', title: 'Amazing Grace', subtitle: 'Traditional · gentle 3/4', source: 'Public-domain traditional hymn (1779)',
    chords: ['G', 'C', 'D'], bpm: 72, level: 1, color: '#d6a45c',
    lines: [
      { chords: ['G', '', '', ''], lyric: 'Amazing grace, how sweet the sound' },
      { chords: ['C', 'G', '', ''], lyric: 'That saved a soul like me' },
      { chords: ['G', '', 'D', ''], lyric: 'I once was lost, but now am found' },
      { chords: ['G', 'C', 'G', ''], lyric: 'Was blind, but now I see' },
    ],
  },
  {
    id: 'homeward-light', title: 'Homeward Light', subtitle: 'FretForward original · 4/4', source: 'Original practice song created for this app',
    chords: ['Em', 'G', 'C', 'D'], bpm: 84, level: 2, color: '#507d71',
    lines: [
      { chords: ['Em', 'G', '', ''], lyric: 'Morning finds the open road' },
      { chords: ['C', 'D', '', ''], lyric: 'One more song and one less load' },
      { chords: ['Em', 'G', '', ''], lyric: 'Every mile becomes a rhyme' },
      { chords: ['C', 'D', 'G', ''], lyric: 'I am finding home in time' },
    ],
  },
  {
    id: 'oh-susanna', title: 'Oh! Susanna', subtitle: 'Traditional · upbeat 4/4', source: 'Public-domain song by Stephen Foster (1848)',
    chords: ['G', 'C', 'D'], bpm: 96, level: 2, color: '#935c44',
    lines: [
      { chords: ['G', '', '', ''], lyric: 'I came from Alabama with a banjo on my knee' },
      { chords: ['G', 'C', 'D', ''], lyric: 'I am going to Louisiana, my true love for to see' },
      { chords: ['G', '', 'D', ''], lyric: 'Oh, Susanna, do not cry for me' },
      { chords: ['G', 'C', 'D', 'G'], lyric: 'I came from Alabama with a banjo on my knee' },
    ],
  },
]
