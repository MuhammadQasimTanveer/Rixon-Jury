import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  LogOut,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Users,
  UserRound,
  Trophy,
  X,
  type LucideIcon,
} from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { EmptyState, ErrorState, Loading } from '../components/StateViews'
import { supabase } from '../lib/supabase'
import { createJudge, deleteJudge, getJudges, updateJudge } from '../services/judgeService'
import { getLeaderboard } from '../services/scoreService'
import { createTeam, deleteTeam, getTeams, updateTeam } from '../services/teamService'
import type { Judge, LeaderboardRow, Team } from '../types'
import logo from '../assets/logo.png'

type AccessState = 'checking' | 'signed-out' | 'not-admin' | 'ready' | 'error'

const fieldClass =
  'w-full rounded-md border border-(--border-color) bg-(--white-color) px-3 py-2.5 text-sm text-(--dark-color) outline-none focus:border-(--primary-color)'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [access, setAccess] = useState<AccessState>('checking')
  const [accessError, setAccessError] = useState<string | null>(null)
  const [teams, setTeams] = useState<Team[]>([])
  const [judges, setJudges] = useState<Judge[]>([])
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([])
  const [loading, setLoading] = useState(false)
  const [dataError, setDataError] = useState<string | null>(null)
  const [teamName, setTeamName] = useState('')
  const [projectTitle, setProjectTitle] = useState('')
  const [track, setTrack] = useState('')
  const [judgeName, setJudgeName] = useState('')
  const [savingTeam, setSavingTeam] = useState(false)
  const [savingJudge, setSavingJudge] = useState(false)
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null)
  const [editingJudgeId, setEditingJudgeId] = useState<string | null>(null)
  const [deletingRecord, setDeletingRecord] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const loadOverview = useCallback(async () => {
    setLoading(true)
    setDataError(null)
    try {
      const [nextTeams, nextJudges, nextLeaderboard] = await Promise.all([
        getTeams(),
        getJudges(),
        getLeaderboard(),
      ])
      setTeams(nextTeams)
      setJudges(nextJudges)
      setLeaderboard(nextLeaderboard)
    } catch (error) {
      setDataError(error instanceof Error ? error.message : 'Failed to load admin dashboard.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const verifyAdmin = async () => {
      try {
        const { data, error: sessionError } = await supabase.auth.getSession()
        if (!active) return
        if (sessionError) {
          setAccessError(sessionError.message)
          setAccess('error')
          return
        }
        if (!data.session) {
          setAccess('signed-out')
          return
        }

        const { data: admin, error } = await supabase
          .from('admins')
          .select('id')
          .eq('id', data.session.user.id)
          .maybeSingle()
        if (!active) return
        if (error) {
          setAccessError(error.message)
          setAccess('error')
        } else {
          setAccess(admin ? 'ready' : 'not-admin')
        }
      } catch (error) {
        if (!active) return
        setAccessError(error instanceof Error ? error.message : 'Unable to verify administrator access.')
        setAccess('error')
      }
    }

    void verifyAdmin()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (access === 'ready') void loadOverview()
  }, [access, loadOverview])

  const handleSaveTeam = async (event: FormEvent) => {
    event.preventDefault()
    const name = teamName.trim()
    if (!name || savingTeam || savingJudge || deletingRecord) return

    setSavingTeam(true)
    setFormError(null)
    try {
      const values = {
        name,
        project_title: projectTitle.trim() || null,
        track: track.trim() || null,
      }
      const team = editingTeamId
        ? await updateTeam(editingTeamId, values)
        : await createTeam(values)
      setTeams((current) =>
        [...current.filter((item) => item.id !== team.id), team].sort((a, b) =>
          a.name.localeCompare(b.name)
        )
      )
      setLeaderboard((current) =>
        current.map((row) =>
          row.team_id === team.id ? { ...row, team_name: team.name } : row
        )
      )
      setEditingTeamId(null)
      setTeamName('')
      setProjectTitle('')
      setTrack('')
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Failed to save team.')
    } finally {
      setSavingTeam(false)
    }
  }

  const handleSaveJudge = async (event: FormEvent) => {
    event.preventDefault()
    const name = judgeName.trim()
    if (!name || savingTeam || savingJudge || deletingRecord) return

    setSavingJudge(true)
    setFormError(null)
    try {
      const judge = editingJudgeId
        ? await updateJudge(editingJudgeId, name)
        : await createJudge(name)
      setJudges((current) =>
        [...current.filter((existing) => existing.id !== judge.id), judge].sort((a, b) =>
          a.name.localeCompare(b.name)
        )
      )
      setEditingJudgeId(null)
      setJudgeName('')
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Failed to save judge.')
    } finally {
      setSavingJudge(false)
    }
  }

  const handleDeleteTeam = async (team: Team) => {
    if (
      deletingRecord ||
      savingTeam ||
      savingJudge ||
      !window.confirm(`Delete ${team.name}? This also permanently deletes its submitted scores.`)
    ) {
      return
    }

    setDeletingRecord(`team:${team.id}`)
    setFormError(null)
    try {
      await deleteTeam(team.id)
      setTeams((current) => current.filter((item) => item.id !== team.id))
      setLeaderboard((current) => current.filter((row) => row.team_id !== team.id))
      if (editingTeamId === team.id) {
        setEditingTeamId(null)
        setTeamName('')
        setProjectTitle('')
        setTrack('')
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Failed to delete team.')
    } finally {
      setDeletingRecord(null)
    }
  }

  const handleDeleteJudge = async (judge: Judge) => {
    if (
      deletingRecord ||
      savingTeam ||
      savingJudge ||
      !window.confirm(`Delete ${judge.name}? This also permanently deletes this judge's submitted scores.`)
    ) {
      return
    }

    setDeletingRecord(`judge:${judge.id}`)
    setFormError(null)
    try {
      await deleteJudge(judge.id)
      setJudges((current) => current.filter((item) => item.id !== judge.id))
      if (editingJudgeId === judge.id) {
        setEditingJudgeId(null)
        setJudgeName('')
      }
      await loadOverview()
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Failed to delete judge.')
    } finally {
      setDeletingRecord(null)
    }
  }

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) {
        setAccessError(error.message)
        setAccess('error')
        return
      }
      navigate('/admin/login', { replace: true })
    } catch (error) {
      setAccessError(error instanceof Error ? error.message : 'Unable to sign out.')
      setAccess('error')
    }
  }

  if (access === 'checking') return <Loading text="Checking administrator access..." />
  if (access === 'signed-out') return <Navigate to="/admin/login" replace />
  if (access === 'error') {
    return <ErrorState message={accessError ?? 'Unable to verify administrator access.'} />
  }
  if (access === 'not-admin') {
    return (
      <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 text-center">
        <ShieldCheck size={32} className="text-(--danger-color)" />
        <h1 className="mt-4 text-xl font-semibold text-(--dark-color)">Admin access required</h1>
        <p className="mt-2 text-sm">This account is not registered as the RIXON administrator.</p>
        <button
          onClick={() => void handleLogout()}
          className="mt-5 rounded-md border border-(--border-color) bg-(--white-color) px-4 py-2 text-sm font-medium text-(--dark-color)"
        >
          Sign out
        </button>
      </div>
    )
  }

  const scoredTeams = leaderboard.filter((row) => row.judges_count > 0).length
  const leaders = leaderboard.filter((row) => row.average_score !== null).slice(0, 3)

  return (
    <div className="min-h-screen">
      <header className="fixed top-0 left-0 z-50 w-full border-b border-(--border-color) bg-(--white-color)">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/admin" aria-label="RIXON admin dashboard">
            <img src={logo} alt="RIXON 26" className="h-8 w-auto" />
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm font-medium text-(--dark-color) sm:inline">Administrator</span>
            <button
              onClick={() => void handleLogout()}
              className="flex items-center gap-1.5 rounded-md border border-(--border-color) px-3 py-2 text-sm font-medium text-(--dark-color) hover:bg-(--bg-color)"
            >
              <LogOut size={15} />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 pb-8 pt-24">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-(--primary-color)">RIXON 26 · ADMIN</p>
            <h1 className="mt-1 text-2xl font-semibold text-(--dark-color)">Event overview</h1>
            <p className="mt-1 text-sm">Manage teams and judges, and monitor scoring progress.</p>
          </div>
          <button
            onClick={() => void loadOverview()}
            disabled={loading}
            className="flex items-center gap-2 rounded-md border border-(--border-color) bg-(--white-color) px-3 py-2 text-sm font-medium text-(--dark-color) hover:bg-(--bg-color) disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {dataError && <ErrorState message={dataError} onRetry={() => void loadOverview()} />}
        {loading && teams.length === 0 && <Loading text="Loading event overview..." />}

        {!dataError && !loading && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <MetricCard icon={Users} label="Teams" value={teams.length} />
              <MetricCard icon={UserRound} label="Judges" value={judges.length} />
              <MetricCard
                icon={Trophy}
                label="Teams with scores"
                value={`${scoredTeams} / ${teams.length}`}
              />
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-2">
              <section className="rounded-lg border border-(--border-color) bg-(--white-color)">
                <div className="border-b border-(--border-color) px-5 py-4">
                  <h2 className="font-semibold text-(--dark-color)">Teams</h2>
                  <p className="mt-1 text-sm">
                    {editingTeamId ? 'Edit the selected team details.' : 'Add a team with its project title and track.'}
                  </p>
                </div>
                <form onSubmit={handleSaveTeam} className="grid gap-3 border-b border-(--border-color) p-5 sm:grid-cols-2">
                  <input
                    value={teamName}
                    onChange={(event) => setTeamName(event.target.value)}
                    placeholder="Team name"
                    aria-label="Team name"
                    maxLength={100}
                    required
                    disabled={savingTeam || savingJudge || deletingRecord !== null}
                    className={fieldClass}
                  />
                  <input
                    value={projectTitle}
                    onChange={(event) => setProjectTitle(event.target.value)}
                    placeholder="Project title"
                    aria-label="Project title"
                    maxLength={200}
                    disabled={savingTeam || savingJudge || deletingRecord !== null}
                    className={fieldClass}
                  />
                  <input
                    value={track}
                    onChange={(event) => setTrack(event.target.value)}
                    placeholder="Track / domain"
                    aria-label="Track or domain"
                    maxLength={100}
                    disabled={savingTeam || savingJudge || deletingRecord !== null}
                    className={fieldClass}
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={savingTeam || savingJudge || deletingRecord !== null}
                      className="flex-1 rounded-md bg-(--primary-color) px-4 py-2.5 text-sm font-medium text-(--white-color) disabled:opacity-50"
                    >
                      {savingTeam ? 'Saving...' : editingTeamId ? 'Save team' : 'Add team'}
                    </button>
                    {editingTeamId && (
                      <button
                        type="button"
                        disabled={savingTeam || savingJudge || deletingRecord !== null}
                        onClick={() => {
                          setEditingTeamId(null)
                          setTeamName('')
                          setProjectTitle('')
                          setTrack('')
                          setFormError(null)
                        }}
                        className="flex items-center gap-1 rounded-md border border-(--border-color) px-3 py-2 text-sm font-medium text-(--dark-color)"
                      >
                        <X size={15} />
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
                {teams.length === 0 ? (
                  <EmptyState message="No teams have been added." />
                ) : (
                  <ul className="divide-y divide-(--border-color)">
                    {teams.map((team) => (
                      <li key={team.id} className="flex items-start justify-between gap-3 px-5 py-3">
                        <div>
                          <p className="font-medium text-(--dark-color)">{team.name}</p>
                          {team.project_title && <p className="text-sm">{team.project_title}</p>}
                        </div>
                        {team.track && (
                          <span className="rounded-full bg-(--secondary-color)/40 px-2.5 py-1 text-xs font-medium text-(--dark-color)">
                            {team.track}
                          </span>
                        )}
                        <div className="flex shrink-0 gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTeamId(team.id)
                              setTeamName(team.name)
                              setProjectTitle(team.project_title ?? '')
                              setTrack(team.track ?? '')
                              setFormError(null)
                            }}
                            disabled={savingTeam || savingJudge || deletingRecord !== null}
                            aria-label={`Edit ${team.name}`}
                            title="Edit team"
                            className="rounded-md p-2 text-(--primary-color) hover:bg-(--primary-color)/10 disabled:opacity-50"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteTeam(team)}
                            disabled={savingTeam || savingJudge || deletingRecord !== null}
                            aria-label={`Delete ${team.name}`}
                            title="Delete team and its submitted scores"
                            className="rounded-md p-2 text-(--danger-color) hover:bg-(--danger-color)/10 disabled:opacity-50"
                          >
                            {deletingRecord === `team:${team.id}` ? (
                              <RefreshCw size={16} className="animate-spin" />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-lg border border-(--border-color) bg-(--white-color)">
                <div className="border-b border-(--border-color) px-5 py-4">
                  <h2 className="font-semibold text-(--dark-color)">Judges</h2>
                  <p className="mt-1 text-sm">
                    {editingJudgeId
                      ? 'Edit the selected judge name.'
                      : 'Added judges appear in the judge sign-in dropdown.'}
                  </p>
                </div>
                <form onSubmit={handleSaveJudge} className="flex gap-3 border-b border-(--border-color) p-5">
                  <input
                    value={judgeName}
                    onChange={(event) => setJudgeName(event.target.value)}
                    placeholder="Judge name"
                    aria-label="Judge name"
                    maxLength={50}
                    required
                    disabled={savingTeam || savingJudge || deletingRecord !== null}
                    className={fieldClass}
                  />
                  <button
                    type="submit"
                    disabled={savingTeam || savingJudge || deletingRecord !== null}
                    className="shrink-0 rounded-md bg-(--primary-color) px-4 py-2.5 text-sm font-medium text-(--white-color) disabled:opacity-50"
                  >
                    {savingJudge ? 'Saving...' : editingJudgeId ? 'Save judge' : 'Add judge'}
                  </button>
                  {editingJudgeId && (
                    <button
                      type="button"
                      disabled={savingTeam || savingJudge || deletingRecord !== null}
                      onClick={() => {
                        setEditingJudgeId(null)
                        setJudgeName('')
                        setFormError(null)
                      }}
                      aria-label="Cancel judge edit"
                      className="rounded-md border border-(--border-color) px-3 py-2 text-sm font-medium text-(--dark-color)"
                    >
                      Cancel
                    </button>
                  )}
                </form>
                {judges.length === 0 ? (
                  <EmptyState message="No judges have been added." />
                ) : (
                  <ul className="divide-y divide-(--border-color)">
                    {judges.map((judge) => (
                      <li key={judge.id} className="flex items-center justify-between gap-3 px-5 py-3">
                        <span className="font-medium text-(--dark-color)">{judge.name}</span>
                        <div className="flex shrink-0 gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingJudgeId(judge.id)
                              setJudgeName(judge.name)
                              setFormError(null)
                            }}
                            disabled={savingTeam || savingJudge || deletingRecord !== null}
                            aria-label={`Edit ${judge.name}`}
                            title="Edit judge"
                            className="rounded-md p-2 text-(--primary-color) hover:bg-(--primary-color)/10 disabled:opacity-50"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteJudge(judge)}
                            disabled={savingTeam || savingJudge || deletingRecord !== null}
                            aria-label={`Delete ${judge.name}`}
                            title="Delete judge and their submitted scores"
                            className="rounded-md p-2 text-(--danger-color) hover:bg-(--danger-color)/10 disabled:opacity-50"
                          >
                            {deletingRecord === `judge:${judge.id}` ? (
                              <RefreshCw size={16} className="animate-spin" />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {formError && <p className="text-sm text-(--danger-color)">{formError}</p>}

            <section className="rounded-lg border border-(--border-color) bg-(--white-color)">
              <div className="flex items-center justify-between border-b border-(--border-color) px-5 py-4">
                <div>
                  <h2 className="font-semibold text-(--dark-color)">Scoring snapshot</h2>
                  <p className="mt-1 text-sm">Read-only leaderboard preview; judges retain ownership of their scorecards.</p>
                </div>
              </div>
              {leaders.length === 0 ? (
                <EmptyState message="Scores will appear here after judges submit evaluations." />
              ) : (
                <ol className="divide-y divide-(--border-color)">
                  {leaders.map((row, index) => (
                    <li key={row.team_id} className="flex items-center justify-between gap-4 px-5 py-3">
                      <span className="font-medium text-(--dark-color)">
                        {index + 1}. {row.team_name}
                      </span>
                      <span className="text-sm font-semibold text-(--primary-color)">
                        {row.average_score?.toFixed(2)} / 50
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  )
}

function MetricCard({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon
  label: string
  value: number | string
}) {
  return (
    <div className="flex items-center gap-4 rounded-lg border border-(--border-color) bg-(--white-color) p-5">
      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-(--primary-color)/10 text-(--primary-color)">
        <Icon size={20} />
      </div>
      <div>
        <p className="text-sm">{label}</p>
        <p className="text-2xl font-semibold text-(--dark-color)">{value}</p>
      </div>
    </div>
  )
}
