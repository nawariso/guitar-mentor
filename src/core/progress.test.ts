import { describe, expect, it } from 'vitest'
import { applyPracticeCompletion, localDateKey, type LearnerProgress } from './progress'

const base: LearnerProgress = { lessons: 1, sessions: 1, streak: 1, minutes: 10, lastPractice: '2026-07-10', transitionSkills: [{ id: 'Em-G', score: 2, attempts: 2 }] }

describe('practice progress', () => {
  it('creates a learner-local calendar key', () => {
    expect(localDateKey(new Date(2026, 0, 2, 23, 30))).toBe('2026-01-02')
  })

  it('continues a streak only on the following calendar day', () => {
    expect(applyPracticeCompletion(base, 'good', '2026-07-11').streak).toBe(2)
    expect(applyPracticeCompletion(base, 'good', '2026-07-15').streak).toBe(1)
  })

  it('does not count two practices on the same day as two streak days', () => {
    const today = { ...base, lastPractice: '2026-07-10', streak: 3 }
    expect(applyPracticeCompletion(today, 'good', '2026-07-10').streak).toBe(3)
  })

  it('caps curriculum completion while retaining total sessions and skill feedback', () => {
    const almostDone = { ...base, lessons: 5, sessions: 8 }
    const result = applyPracticeCompletion(almostDone, 'hard', '2026-07-11')
    expect(result.lessons).toBe(5)
    expect(result.sessions).toBe(9)
    expect(result.transitionSkills[0]).toMatchObject({ score: 1, attempts: 3 })
  })
})
