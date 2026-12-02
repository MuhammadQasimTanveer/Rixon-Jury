import { supabase } from '../lib/supabase'
import type { LeaderboardRow, Score } from '../types'

export async function getJudgeScores(judgeId: string): Promise<Score[]> {
  const { data, error } = await supabase
    .from('scores')
    .select('team_id, criterion_id, score')
    .eq('judge_id', judgeId)
  if (error) throw new Error(error.message)
  return data
}

export async function submitScores(
  judgeId: string,
  teamId: string,
  values: Record<string, number>
): Promise<void> {
  const rows = Object.entries(values).map(([criterion_id, score]) => ({
    judge_id: judgeId,
    team_id: teamId,
    criterion_id,
    score,
  }))

  const { error } = await supabase.from('scores').insert(rows)

  if (error) {
    if (error.code === '23505') {
      throw new Error('You have already submitted scores for this team.')
    }
    throw new Error(error.message)
  }
}

export async function getLeaderboard(): Promise<LeaderboardRow[]> {
  const { data, error } = await supabase.from('leaderboard').select('*')
  if (error) throw new Error(error.message)
  return data.map((row) => ({
    ...row,
    average_score: row.average_score === null ? null : Number(row.average_score),
    judges_count: Number(row.judges_count),
  }))
}
