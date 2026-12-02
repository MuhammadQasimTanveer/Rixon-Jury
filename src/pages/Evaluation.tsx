import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import ScoreInput from '../components/ScoreInput'
import { EmptyState, ErrorState, Loading } from '../components/StateViews'
import { useAuthStore } from '../store/authStore'
import { useEvaluationStore } from '../store/evaluationStore'
import { MAX_SCORE, TOTAL_MARKS } from '../types'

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
  if (criteria.length !== TOTAL_MARKS / MAX_SCORE) {
    return (
      <ErrorState
        message={`The rubric must contain ${TOTAL_MARKS / MAX_SCORE} criteria. Check the criteria in seed.sql.`}
      />
    )
  }

  const saved = scores.filter((s) => s.team_id === team.id)
  const isSubmitted = criteria.every((c) => saved.some((s) => s.criterion_id === c.id))

  // After submission show the saved scores, read only
  const current: Record<string, number> = isSubmitted
    ? Object.fromEntries(saved.map((s) => [s.criterion_id, s.score]))
    : values

  const scoredCount = criteria.filter((c) => current[c.id] !== undefined).length
  const isComplete = scoredCount === criteria.length
  const total = criteria.reduce((sum, c) => sum + (current[c.id] ?? 0), 0)
  const maxTotal = TOTAL_MARKS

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
        <p className="text-xs font-medium uppercase tracking-wide text-(--text-color)">Team Name</p>
        <h1 className="mt-1 text-xl font-semibold text-(--dark-color)">{team.name}</h1>
        <dl className="mt-5 grid gap-4 border-t border-(--border-color) pt-4 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-(--text-color)">Track/Domain</dt>
            <dd className="mt-1 text-sm font-medium text-(--dark-color)">{team.track || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-(--text-color)">Project Title</dt>
            <dd className="mt-1 text-sm font-medium text-(--dark-color)">{team.project_title || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-(--text-color)">Judge Name</dt>
            <dd className="mt-1 text-sm font-medium text-(--dark-color)">{judge.name}</dd>
          </div>
        </dl>
      </div>

      {isSubmitted && (
        <div className="flex items-center gap-2 rounded-lg border border-(--success-color)/20 bg-(--success-color)/5 p-4 text-sm text-(--success-color)">
          <CheckCircle2 size={18} />
          <span>This scorecard has been submitted and is read-only.</span>
        </div>
      )}

      <section className="space-y-5 rounded-lg border border-(--border-color) bg-(--white-color) p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-(--border-color) pb-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-(--primary-color)">
              Phase 1 &amp; Business Ideation Evaluation
            </p>
            <h2 className="mt-1 font-semibold text-(--dark-color)">Official Judges' Evaluation Scorecard</h2>
            <p className="mt-1 text-sm">
              10 criteria · 0 to {MAX_SCORE} marks each · {TOTAL_MARKS} marks total
            </p>
          </div>
          <p className="text-sm font-semibold text-(--dark-color)">
            {scoredCount} / {criteria.length} scored
          </p>
        </div>

        <div className="divide-y divide-(--border-color)">
          {criteria.map((criterion, index) => (
            <div key={criterion.id} className="space-y-3 py-5 first:pt-0 last:pb-0">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-medium text-(--dark-color)">
                    {index + 1}. {criterion.name}
                  </h3>
                  <span className="shrink-0 text-xs font-medium text-(--text-color)">
                    Max {MAX_SCORE}
                  </span>
                </div>
                {criterion.description && <p className="mt-1 text-sm">{criterion.description}</p>}
              </div>
              <p className="text-xs font-medium uppercase tracking-wide text-(--text-color)">
                Awarded score
              </p>
              <ScoreInput
                value={current[criterion.id]}
                disabled={isSubmitted}
                onChange={(score) =>
                  setValues((previous) => ({ ...previous, [criterion.id]: score }))
                }
              />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-(--border-color) pt-4">
          <p className="font-semibold text-(--dark-color)">
            Total score: {total} / {maxTotal}
          </p>
          {!isSubmitted && (
            <button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={!isComplete || submitting}
              className="rounded-md bg-(--primary-color) px-5 py-2.5 text-sm font-medium text-(--white-color) disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit scorecard'}
            </button>
          )}
        </div>
        {submitError && <p className="text-sm text-(--danger-color)">{submitError}</p>}
      </section>
    </div>
  )
}