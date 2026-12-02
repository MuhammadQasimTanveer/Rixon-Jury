import { CheckCircle2, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState, ErrorState, Loading } from '../components/StateViews'
import { useAuthStore } from '../store/authStore'
import { useEvaluationStore } from '../store/evaluationStore'

export default function Dashboard() {
  const judge = useAuthStore((s) => s.judge)
  const { teams, criteria, scores, loading, error, load } = useEvaluationStore()

  if (!judge) return null
  if (loading) return <Loading text="Loading teams..." />
  if (error) return <ErrorState message={error} onRetry={() => load(judge.id)} />
  if (teams.length === 0) return <EmptyState message="No teams have been added yet." />

 
  const isSubmitted = (teamId: string) =>
    criteria.length > 0 &&
    criteria.every((c) => scores.some((s) => s.team_id === teamId && s.criterion_id === c.id))

  const doneCount = teams.filter((t) => isSubmitted(t.id)).length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-(--dark-color)">Welcome, {judge.name}</h1>
        <p className="mt-1 text-sm">
          {doneCount} of {teams.length} teams evaluated
        </p>
        <div className="mt-3 h-1.5 w-full rounded-full bg-(--border-color)">
          <div
            className="h-1.5 rounded-full bg-(--primary-color)"
            style={{ width: `${(doneCount / teams.length) * 100}%` }}
          />
        </div>
        {doneCount === teams.length && (
          <p className="mt-3 text-sm">
            All teams evaluated.{' '}
            <Link to="/leaderboard" className="font-medium text-(--primary-color)">
              View leaderboard
            </Link>
          </p>
        )}
      </div>

      <div className="divide-y divide-(--border-color) rounded-lg border border-(--border-color) bg-(--white-color)">
        {teams.map((team) => {
          const done = isSubmitted(team.id)
          return (
            <Link
              key={team.id}
              to={`/team/${team.id}`}
              className="flex items-center justify-between gap-4 p-4 hover:bg-(--bg-color)"
            >
              <div className="min-w-0">
                <p className="font-medium text-(--dark-color)">{team.name}</p>
                {team.project_title && <p className="truncate text-sm">{team.project_title}</p>}
                {team.track && <p className="text-xs">{team.track}</p>}
              </div>

              <div className="flex shrink-0 items-center gap-3">
                {done ? (
                  <span className="flex items-center gap-1 text-sm font-medium text-(--success-color)">
                    <CheckCircle2 size={16} />
                    Submitted
                  </span>
                ) : (
                  <span className="rounded-full bg-(--secondary-color) px-2.5 py-0.5 text-xs font-medium text-(--dark-color)">
                    Pending
                  </span>
                )}
                <ChevronRight size={16} />
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
