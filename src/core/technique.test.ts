import { describe, expect, it } from 'vitest'
import { techniqueCourses, advancePattern } from './technique'

describe('beginner guitar technique curriculum', () => {
  it('teaches safe strumming motion before mixed down-up patterns', () => {
    const course = techniqueCourses.strumming
    expect(course.steps.map((step) => step.id)).toEqual([
      'hold-pick', 'air-motion', 'muted-downstrokes', 'first-pattern',
    ])
    expect(course.steps[2].pattern?.map((beat) => beat.motion)).toEqual(['down', 'down', 'down', 'down'])
    expect(course.steps[3].pattern?.some((beat) => beat.motion === 'up')).toBe(true)
  })

  it('maps PIMA fingers to strings before teaching an alternating pattern', () => {
    const course = techniqueCourses.plucking
    expect(course.steps[0].body).toContain('P = thumb')
    expect(course.steps[0].body).toContain('i = index')
    expect(course.steps.at(-1)?.pattern?.map((beat) => beat.finger)).toEqual(['P', 'i', 'm', 'a', 'm', 'i'])
  })

  it('loops a guided pattern without moving past its last motion', () => {
    expect(advancePattern(0, 4)).toBe(1)
    expect(advancePattern(3, 4)).toBe(0)
    expect(advancePattern(4, 0)).toBe(0)
  })
})
