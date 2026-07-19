const chromatic = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']
const enharmonic: Record<string, string> = { 'C♯': 'D♭', 'G♯': 'A♭', 'D♯': 'E♭', 'A♯': 'B♭' }

export function clampTranspose(steps: number) {
  return Math.max(-11, Math.min(11, steps))
}

export function transposeChord(chord: string, steps: number) {
  if (!chord) return ''
  const minor = chord.endsWith('m')
  const rawRoot = minor ? chord.slice(0, -1) : chord
  const root = enharmonic[rawRoot] ?? rawRoot
  const index = chromatic.indexOf(root)
  if (index < 0) return chord
  const normalized = ((index + steps) % 12 + 12) % 12
  return chromatic[normalized] + (minor ? 'm' : '')
}
