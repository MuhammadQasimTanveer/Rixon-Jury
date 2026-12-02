import { useEffect, useState } from 'react'
import { RefreshCw, Trophy } from 'lucide-react'
import { EmptyState, ErrorState, Loading } from '../components/StateViews'
import { getLeaderboard } from '../services/scoreService'
import { TOTAL_MARKS, type LeaderboardRow } from '../types'

type ScoredRow = LeaderboardRow & { average_score: number }

export default function Leaderboard() {
  const [rows, setRows] = useState<LeaderboardRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchLeaderboard = () => {
    setLoading(true)
    setError(null)
    getLeaderboard()
      .then(setRows)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load leaderboard'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchLeaderboard()
  }, [])

  if (loading) return <Loading text="Loading leaderboard..." />
  if (error) return <ErrorState message={error} onRetry={fetchLeaderboard} />
  if (rows.length === 0) return <EmptyState message="No teams have been added yet." />

  const scored = rows
    .filter((r): r is ScoredRow => r.average_score !== null)
    .sort((a, b) => b.average_score - a.average_score)
  const unscored = rows.filter((r) => r.average_score === null)

  // Teams with the same score share a rank (1, 1, 3)
  let lastScore: number | null = null
  let lastRank = 0
  const ranked = scored.map((row, i) => {
    if (row.average_score !== lastScore) {
      lastRank = i + 1
      lastScore = row.average_score
    }
    return { ...row, rank: lastRank }
  })

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-(--dark-color)">Leaderboard</h1>
          <p className="mt-1 text-sm">Average total across all judges, out of {TOTAL_MARKS}</p>
        </div>
        <button
          onClick={fetchLeaderboard}
          className="flex items-center gap-1.5 rounded-md border border-(--border-color) bg-(--white-color) px-3 py-1.5 text-sm font-medium text-(--dark-color) hover:bg-(--bg-color)"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      <div className="divide-y divide-(--border-color) rounded-lg border border-(--border-color) bg-(--white-color)">
        {ranked.map((row) => {
          const isTop = row.rank <= 3
          return (
            <div
              key={row.team_id}
              className={`flex items-center gap-4 p-4 ${isTop ? 'bg-(--secondary-color)/20' : ''}`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                  isTop
                    ? 'bg-(--secondary-color) text-(--dark-color)'
                    : 'bg-(--bg-color) text-(--text-color)'
                }`}
              >
                {row.rank}
              </div>

              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-medium text-(--dark-color)">
                  {row.team_name}
                  {row.rank === 1 && <Trophy size={16} className="text-(--primary-color)" />}
                </p>
                <p className="text-xs">
                  {row.judges_count} {row.judges_count === 1 ? 'judge' : 'judges'}
                </p>
              </div>

              <p className="text-lg font-semibold text-(--primary-color)">
                {row.average_score.toFixed(2)}
                <span className="text-sm font-normal text-(--text-color)"> / {TOTAL_MARKS}</span>
              </p>
            </div>
          )
        })}

        {unscored.map((row) => (
          <div key={row.team_id} className="flex items-center gap-4 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-(--bg-color) text-sm text-(--text-color)">
              -
            </div>
            <p className="min-w-0 flex-1 font-medium text-(--dark-color)">{row.team_name}</p>
            <p className="text-sm">Not scored yet</p>
          </div>
        ))}
      </div>
    </div>
  )
}