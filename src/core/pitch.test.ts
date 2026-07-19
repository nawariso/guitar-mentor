import { describe, expect, it } from 'vitest'
import { autoCorrelate, frequencyToNote } from './pitch'

describe('pitch detection', () => {
  it('detects a 440 Hz sine wave close to A4', () => {
    const sampleRate = 48000
    const samples = new Float32Array(4096)
    for (let i = 0; i < samples.length; i += 1) {
      samples[i] = Math.sin((2 * Math.PI * 440 * i) / sampleRate)
    }
    const frequency = autoCorrelate(samples, sampleRate)
    expect(frequency).toBeGreaterThan(437)
    expect(frequency).toBeLessThan(443)
    expect(frequencyToNote(frequency)).toMatchObject({ name: 'A', octave: 4 })
  })

  it('returns no pitch for silence', () => {
    expect(autoCorrelate(new Float32Array(2048), 48000)).toBe(-1)
  })
})
