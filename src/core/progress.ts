import { selectWeakestTransition, updateTransitionSkill, type TransitionSkill } from './learning'

export type LearnerProgress = {
  lessons: number
  sessions: number
  streak: number
  minutes: number
  lastPractice?: string
  transitionSkills: TransitionSkill[]
}

export const defaultProgress: LearnerProgress = {
  lessons: 0,
  sessions: 0,
  streak: 0,
  minutes: 0,
  transitionSkills: [
    { id: 'Em-G', score: 1, attempts: 0 },
    { id: 'G-C', score: 2, attempts: 0 },
    { id: 'C-D', score: 2, attempts: 0 },
  ],
}

export function localDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function dayDifference(previous: string, current: string) {
  const from = Date.parse(`${previous}T00:00:00Z`)
  const to = Date.parse(`${current}T00:00:00Z`)
  return Math.round((to - from) / 86_400_000)
}

export function applyPracticeCompletion(progress: LearnerProgress, result: 'hard' | 'good', today: string): LearnerProgress {
  const gap = progress.lastPractice ? dayDifference(progress.lastPractice, today) : null
  const streak = gap === 0 ? progress.streak : gap === 1 ? progress.streak + 1 : 1
  const skills = progress.transitionSkills.length ? progress.transitionSkills : defaultProgress.transitionSkills
  const weakest = selectWeakestTransition(skills)
  return {
    ...progress,
    lessons: Math.min(5, progress.lessons + 1),
    sessions: (progress.sessions ?? 0) + 1,
    minutes: progress.minutes + 10,
    streak,
    lastPractice: today,
    transitionSkills: skills.map((skill) => skill.id === weakest.id ? updateTransitionSkill(skill, result) : skill),
  }
}
