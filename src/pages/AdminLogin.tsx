import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import logo from '../assets/logo.png'

const fieldClass =
  'w-full rounded-md border border-(--border-color) bg-(--white-color) px-3 py-2.5 text-sm text-(--dark-color) outline-none focus:border-(--primary-color)'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [alreadySignedIn, setAlreadySignedIn] = useState<boolean | null>(null)

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data, error: sessionError }) => {
        if (sessionError) setError(sessionError.message)
        setAlreadySignedIn(Boolean(data.session))
      })
      .catch((sessionError: unknown) => {
        setError(sessionError instanceof Error ? sessionError.message : 'Unable to check the current session.')
        setAlreadySignedIn(false)
      })
  }, [])

  if (alreadySignedIn) return <Navigate to="/admin" replace />

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const cleanUsername = username.trim().toLowerCase()
    if (!/^[a-z0-9._-]{3,32}$/.test(cleanUsername)) {
      setError('Use 3–32 letters, numbers, dots, underscores, or hyphens for the admin name.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: `${cleanUsername}@rixon.invalid`,
        password,
      })
      if (signInError) {
        setError(signInError.message)
        return
      }

      navigate('/admin', { replace: true })
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : 'Unable to sign in.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-lg border border-(--border-color) bg-(--white-color) p-8">
        <div className="mb-7 flex flex-col items-center">
          <img src={logo} alt="RIXON 26" className="h-auto w-44 object-contain" />
          <h1 className="mt-4 text-lg font-semibold text-(--dark-color)">Admin sign in</h1>
          <p className="mt-1 text-center text-sm">Use the administrator account provided for RIXON.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-username" className="mb-1.5 block text-sm font-medium text-(--dark-color)">
              Admin name
            </label>
            <input
              id="admin-username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              minLength={3}
              maxLength={32}
              pattern="[A-Za-z0-9._-]{3,32}"
              placeholder="admin"
              required
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium text-(--dark-color)">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
              className={fieldClass}
            />
          </div>

          {error && <p className="text-sm text-(--danger-color)">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-(--primary-color) px-4 py-2.5 text-sm font-medium text-(--white-color) disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm">
          <Link to="/login" className="font-medium text-(--primary-color)">
            Return to judge sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
