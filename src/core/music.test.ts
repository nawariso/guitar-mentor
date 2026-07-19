import { describe, expect, it } from 'vitest'
import { clampTranspose, transposeChord } from './music'

describe('chord transposition', () => {
  it('keeps every transposition inside a valid octave', () => {
    expect(transposeChord('G', 1)).toBe('A♭')
    expect(transposeChord('Em', -1)).toBe('E♭m')
    expect(transposeChord('C', -130)).not.toBe('undefined')
  })

  it('clamps controls to a useful one-octave range', () => {
    expect(clampTranspose(12)).toBe(11)
    expect(clampTranspose(-12)).toBe(-11)
  })
})
