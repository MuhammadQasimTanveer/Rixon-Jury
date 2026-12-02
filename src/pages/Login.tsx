import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ErrorState, Loading } from '../components/StateViews'
import { createJudge, getJudges } from '../services/judgeService'
import { useAuthStore } from '../store/authStore'
import type { Judge } from '../types'
import logo from '../assets/logo.png'

const NEW_JUDGE = 'new'

const fieldClass =
  'w-full rounded-md border border-(--border-color) bg-(--white-color) px-3 py-2.5 text-sm text-(--dark-color) outline-none focus:border-(--primary-color)'

export default function Login() {
  const { judge, login } = useAuthStore()
  const [judges, setJudges] = useState<Judge[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [newName, setNewName] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const fetchJudges = () => {
    setLoading(true)
    setError(null)
    getJudges()
      .then(setJudges)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load judges'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchJudges()
  }, [])

  if (judge) return <Navigate to="/" replace />

  const isNew = judges.length === 0 || selectedId === NEW_JUDGE
  const cleanName = newName.trim().replace(/\s+/g, ' ')
  const canSubmit = !submitting && (isNew ? cleanName.length > 0 : selectedId !== '')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return

    setSubmitting(true)
    setSubmitError(null)

    try {
      let chosen: Judge | undefined

      if (isNew) {
        chosen =
          judges.find((j) => j.name.toLowerCase() === cleanName.toLowerCase()) ??
          (await createJudge(cleanName))
      } else {
        chosen = judges.find((j) => j.id === selectedId)
      }

      if (chosen) login(chosen)
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Login failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-lg border border-(--border-color) bg-(--white-color) p-8">
        <div className="mb-7 flex flex-col items-center">
          <img
            src={logo}
            alt="RIXON 26"
            className="w-44 h-auto object-contain"
          />
          <p className="mt-2 text-center text-sm text-(--text-color)">
            Simple and fair hackathon judging
          </p>
        </div>

        {loading && <Loading />}
        {!loading && error && <ErrorState message={error} onRetry={fetchJudges} />}

        {!loading && !error && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {judges.length > 0 && (
              <div>
                <label
                  htmlFor="judge"
                  className="mb-1.5 block text-sm font-medium text-(--dark-color)"
                >
                  Select your name
                </label>

                <select
                  id="judge"
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className={fieldClass}
                >
                  <option value="">Choose judge</option>

                  {judges.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.name}
                    </option>
                  ))}

                  <option value={NEW_JUDGE}>My name is not listed</option>
                </select>
              </div>
            )}

            {isNew && (
              <div>
                <label
                  htmlFor="name"
                  className="mb-1.5 block text-sm font-medium text-(--dark-color)"
                >
                  Enter your name
                </label>

                <input
                  id="name"
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  maxLength={50}
                  placeholder="Full name"
                  autoFocus
                  className={fieldClass}
                />
              </div>
            )}

            {submitError && (
              <p className="text-sm text-(--danger-color)">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={!canSubmit}
              className="w-full rounded-md bg-(--primary-color) px-4 py-2.5 text-sm font-medium text-(--white-color) disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Please wait...' : 'Login'}
            </button>
          </form>
        )}
        <p className="mt-4 text-center text-sm">
          Admin?{' '}
          <Link to="/admin/login" className="font-medium text-(--primary-color)">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  )
}