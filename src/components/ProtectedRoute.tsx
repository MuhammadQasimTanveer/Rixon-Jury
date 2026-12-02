import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function ProtectedRoute() {
  const judge = useAuthStore((s) => s.judge)
  return judge ? <Outlet /> : <Navigate to="/login" replace />
}
