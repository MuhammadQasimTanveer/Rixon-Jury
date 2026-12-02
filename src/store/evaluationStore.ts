import { create } from 'zustand'
import { getCriteria } from '../services/criteriaService'
import { getJudgeScores, submitScores } from '../services/scoreService'
import { getTeams } from '../services/teamService'
import type { Criterion, Score, Team } from '../types'

interface EvaluationState {
  teams: Team[]
  criteria: Criterion[]
  scores: Score[]
  loading: boolean
  error: string | null
  load: (judgeId: string) => Promise<void>
  submit: (judgeId: string, teamId: string, values: Record<string, number>) => Promise<void>
  reset: () => void
}

export const useEvaluationStore = create<EvaluationState>((set) => ({
  teams: [],
  criteria: [],
  scores: [],
  loading: true,
  error: null,

  load: async (judgeId) => {
    set({ loading: true, error: null })
    try {
      const [teams, criteria, scores] = await Promise.all([
        getTeams(),
        getCriteria(),
        getJudgeScores(judgeId),
      ])
      set({ teams, criteria, scores, loading: false })
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Something went wrong', loading: false })
    }
  },

  submit: async (judgeId, teamId, values) => {
    try {
      await submitScores(judgeId, teamId, values)
      const added = Object.entries(values).map(([criterion_id, score]) => ({
        team_id: teamId,
        criterion_id,
        score,
      }))
      set((state) => ({ scores: [...state.scores, ...added] }))
    } catch (e) {
      const scores = await getJudgeScores(judgeId).catch(() => null)
      if (scores) set({ scores })
      throw e
    }
  },

  reset: () => set({ teams: [], criteria: [], scores: [], error: null, loading: true }),
}))
