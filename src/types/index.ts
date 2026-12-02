export interface Judge {
  id: string
  name: string
}

export interface Team {
  id: string
  name: string
  description: string | null
}

export interface Criterion {
  id: string
  name: string
  description: string | null
  weight: number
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
