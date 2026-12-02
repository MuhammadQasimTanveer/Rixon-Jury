// Rubric: 10 criteria, each scored 0 to MAX_SCORE
export const MAX_SCORE = 5
export const TOTAL_MARKS = 50

export interface Judge {
  id: string
  name: string
}

export interface Team {
  id: string
  name: string
  project_title: string | null
  track: string | null
}

export interface Criterion {
  id: string
  name: string
  description: string | null
  position: number
}

export interface Score {
  team_id: string
  criterion_id: string
  score: number
}

export interface LeaderboardRow {
  team_id: string
  team_name: string
  average_score: number | null
  judges_count: number
}