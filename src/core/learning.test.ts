import { describe, expect, it } from 'vitest'
import { buildDailyPlan, selectWeakestTransition, transitionChordNames, updateTransitionSkill } from './learning'

describe('daily practice planning', () => {
  it('builds a balanced 10-minute session around the weakest transition', () => {
    const skills = [
      { id: 'C-G', score: 4, attempts: 5 },
      { id: 'Em-G', score: 1, attempts: 3 },
    ]
    const plan = buildDailyPlan(10, skills)

    expect(plan.map((item) => item.type)).toEqual(['warmup', 'lesson', 'song'])
    expect(plan.reduce((total, item) => total + item.minutes, 0)).toBe(10)
    expect(plan[0].focus).toContain('Em → G')
  })

  it('selects and parses the same weakest transition used by practice', () => {
    const skills = [
      { id: 'G-C', score: 3, attempts: 1 },
      { id: 'C-D', score: 1, attempts: 2 },
    ]
    expect(selectWeakestTransition(skills)?.id).toBe('C-D')
    expect(transitionChordNames('C-D')).toEqual(['C', 'D'])
  })

  it('brings a hard transition score down without going below zero', () => {
    expect(updateTransitionSkill({ id: 'C-G', score: 2, attempts: 2 }, 'hard')).toEqual({
      id: 'C-G', score: 1, attempts: 3,
    })
    expect(updateTransitionSkill({ id: 'C-G', score: 0, attempts: 2 }, 'hard').score).toBe(0)
  })
})
