import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { useEvaluationStore } from '../store/evaluationStore'
import Navbar from './Navbar'

export default function Layout() {
  const judgeId = useAuthStore((s) => s.judge?.id)
  const load = useEvaluationStore((s) => s.load)

  useEffect(() => {
    if (judgeId) load(judgeId)
  }, [judgeId, load])

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 pb-8 pt-24">
        <Outlet />
      </main>
    </div>
  )
}