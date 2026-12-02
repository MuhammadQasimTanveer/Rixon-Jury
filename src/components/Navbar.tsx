import { useEffect, useState } from 'react'
import { LayoutDashboard, LogOut, Trophy, Menu, X } from 'lucide-react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import logo from '../assets/logo.png'
import { useAuthStore } from '../store/authStore'
import { useEvaluationStore } from '../store/evaluationStore'

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy, end: false },
]

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex h-16 items-center gap-2 border-b-2 px-3 text-sm font-medium transition-colors ${
    isActive
      ? 'border-(--secondary-color) text-(--primary-color)'
      : 'border-transparent text-(--text-color) hover:text-(--dark-color)'
  }`

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { judge, logout } = useAuthStore()
  const reset = useEvaluationStore((s) => s.reset)

  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  const initials = (judge?.name ?? '')
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  useEffect(() => setOpen(false), [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLogout = () => {
    reset()
    logout()
    navigate('/login')
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b bg-(--white-color) transition-shadow ${
        scrolled ? 'border-(--border-color) shadow-sm' : 'border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-4 sm:gap-8">
          <NavLink to="/">
            <img src={logo} alt="RIXON Jury" className="h-6 w-auto sm:h-8" />
          </NavLink>

          <nav className="hidden items-center gap-2 sm:flex">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={linkClass}>
                <Icon size={16} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-(--primary-color)/10 text-sm font-semibold text-(--primary-color)">
              {initials}
            </div>
            <div className="hidden leading-tight md:block">
              <p className="text-sm font-medium text-(--dark-color)">{judge?.name}</p>
              <p className="text-xs">Judge</p>
            </div>
          </div>

          <div className="hidden h-6 w-px bg-(--border-color) sm:block" />

          <button
            onClick={handleLogout}
            aria-label="Logout"
            className="hidden items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-(--text-color) hover:bg-(--bg-color) hover:text-(--dark-color) sm:flex"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>

          <button
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            className="rounded-md p-2 text-(--text-color) hover:bg-(--bg-color) sm:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-(--border-color) p-3 sm:hidden">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium ${
                  isActive
                    ? 'bg-(--primary-color)/5 text-(--primary-color)'
                    : 'text-(--text-color) hover:bg-(--bg-color)'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
          <button
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-(--text-color) hover:bg-(--bg-color)"
          >
            <LogOut size={18} />
            Logout
          </button>
        </nav>
      )}
    </header>
  )
}