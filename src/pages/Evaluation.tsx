import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import ScoreInput from '../components/ScoreInput'
import { EmptyState, ErrorState, Loading } from '../components/StateViews'
import { useAuthStore } from '../store/authStore'
import { useEvaluationStore } from '../store/evaluationStore'

export default function Evaluation() {
  const { teamId } = useParams()
  const navigate = useNavigate()
  const judge = useAuthStore((s) => s.judge)
  const { teams, criteria, scores, loading, error, load, submit } = useEvaluationStore()

  const [values, setValues] = useState<Record<string, number>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  if (!judge) return null
  if (loading) return <Loading text="Loading evaluation..." />
  if (error) return <ErrorState message={error} onRetry={() => load(judge.id)} />

  const team = teams.find((t) => t.id === teamId)
  if (!team) return <EmptyState message="Team not found." />
  if (criteria.length === 0) return <EmptyState message="No evaluation criteria added yet." />

  const saved = scores.filter((s) => s.team_id === team.id)
  const isSubmitted = criteria.every((c) => saved.some((s) => s.criterion_id === c.id))

  const current: Record<string, number> = isSubmitted
    ? Object.fromEntries(saved.map((s) => [s.criterion_id, s.score]))
    : values

  const scoredCount = criteria.filter((c) => current[c.id] !== undefined).length
  const isComplete = scoredCount === criteria.length

  const handleSubmit = async () => {
    if (!isComplete || submitting) return
    if (!window.confirm(`Submit scores for ${team.name}? You cannot change them afterwards.`)) return

    setSubmitting(true)
    setSubmitError(null)
    try {
      await submit(judge.id, team.id, values)
      navigate('/')
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : 'Submission failed. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-(--primary-color)"
      >
        <ArrowLeft size={16} />
        Back to teams
      </Link>

      <div className="rounded-lg border border-(--border-color) bg-(--white-color) p-6">
        <h1 className="text-xl font-semibold text-(--dark-color)">{team.name}</h1>
        {team.description && <p className="mt-2 text-sm">{team.description}</p>}
      </div>

      {isSubmitted && (
        <div className="flex items-center gap-2 rounded-md border border-(--success-color) bg-(--white-color) px-4 py-3 text-sm font-medium text-(--success-color)">
          <CheckCircle2 size={16} />
          You have already submitted scores for this team.
        </div>
      )}

      <div className="divide-y divide-(--border-color) rounded-lg border border-(--border-color) bg-(--white-color)">
        {criteria.map((c) => (
          <div key={c.id} className="p-6">
            <div className="mb-3">
              <h2 className="font-medium text-(--dark-color)">
                {c.name}
                {c.weight !== 1 && (
                  <span className="ml-2 text-xs font-normal">Weight x{c.weight}</span>
                )}
              </h2>
              {c.description && <p className="text-sm">{c.description}</p>}
            </div>
            <ScoreInput
              value={current[c.id]}
              onChange={(n) => setValues((prev) => ({ ...prev, [c.id]: n }))}
              disabled={isSubmitted || submitting}
            />
          </div>
        ))}
      </div>

      {!isSubmitted && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm">
            {scoredCount} of {criteria.length} criteria scored
          </p>
          <button
            onClick={handleSubmit}
            disabled={!isComplete || submitting}
            className="rounded-md bg-(--primary-color) px-5 py-2.5 text-sm font-medium text-(--white-color) disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit scores'}
          </button>
        </div>
      )}

      {submitError && <p className="text-sm text-(--danger-color)">{submitError}</p>}
    </div>
  )
}
