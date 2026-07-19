export type TransitionSkill = { id: string; score: number; attempts: number }
export type PracticeItem = { type: 'warmup' | 'lesson' | 'song'; minutes: number; title: string; focus: string }

const prettyTransition = (id: string) => id.replace('-', ' → ')

export function selectWeakestTransition(skills: TransitionSkill[]) {
  return [...skills].sort((a, b) => a.score - b.score || b.attempts - a.attempts)[0]
}

export function transitionChordNames(id?: string): [string, string] {
  const [from = 'Em', to = 'G'] = id?.split('-') ?? []
  return [from, to]
}

export function buildDailyPlan(minutes: number, skills: TransitionSkill[]): PracticeItem[] {
  const duration = Math.max(5, minutes)
  const weakest = selectWeakestTransition(skills)
  const warmup = Math.max(2, Math.round(duration * 0.3))
  const lesson = Math.max(2, Math.round(duration * 0.3))
  const song = duration - warmup - lesson
  return [
    { type: 'warmup', minutes: warmup, title: 'Smooth chord changes', focus: weakest ? `${prettyTransition(weakest.id)} transitions` : 'Em → G transitions' },
    { type: 'lesson', minutes: lesson, title: 'Steady down-strums', focus: 'Count 1 · 2 · 3 · 4' },
    { type: 'song', minutes: Math.max(1, song), title: 'Play a real song', focus: 'Amazing Grace — verse 1' },
  ]
}

export function updateTransitionSkill(skill: TransitionSkill, result: 'hard' | 'good'): TransitionSkill {
  return {
    ...skill,
    attempts: skill.attempts + 1,
    score: result === 'good' ? Math.min(5, skill.score + 1) : Math.max(0, skill.score - 1),
  }
}
