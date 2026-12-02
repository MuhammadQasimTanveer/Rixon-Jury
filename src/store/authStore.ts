import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Judge } from '../types'

interface AuthState {
  judge: Judge | null
  login: (judge: Judge) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      judge: null,
      login: (judge) => set({ judge }),
      logout: () => set({ judge: null }),
    }),
    { name: 'rixon-jury-judge' }
  )
)
