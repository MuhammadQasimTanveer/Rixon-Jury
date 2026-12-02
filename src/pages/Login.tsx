import { useEffect, useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { Gavel } from 'lucide-react'
import { EmptyState, ErrorState, Loading } from '../components/StateViews'
import { getJudges } from '../services/judgeService'
import { useAuthStore } from '../store/authStore'
import type { Judge } from '../types'

export default function Login() {
  const { judge, login } = useAuthStore()
  const [judges, setJudges] = useState<Judge[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const selected = judges.find((j) => j.id === selectedId)
    if (selected) login(selected)
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-lg border border-(--border-color) bg-(--white-color) p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-(--primary-color)">
            <Gavel size={22} className="text-(--secondary-color)" />
          </div>
          <h1 className="text-xl font-semibold text-(--dark-color)">RIXON Jury</h1>
          <p className="text-sm">RIXON 26 judging portal</p>
        </div>

        {loading && <Loading />}
        {!loading && error && <ErrorState message={error} onRetry={fetchJudges} />}
        {!loading && !error && judges.length === 0 && (
          <EmptyState message="No judges found." />
        )}

        {!loading && !error && judges.length > 0 && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="judge" className="mb-1.5 block text-sm font-medium text-(--dark-color)">
                Select your name
              </label>
              <select
                id="judge"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full rounded-md border border-(--border-color) bg-(--white-color) px-3 py-2.5 text-sm text-(--dark-color) outline-none focus:border-(--primary-color)"
              >
                <option value="">Choose judge</option>
                {judges.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={!selectedId}
              className="w-full rounded-md bg-(--primary-color) px-4 py-2.5 text-sm font-medium text-(--white-color) disabled:cursor-not-allowed disabled:opacity-50"
            >
              Login
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
