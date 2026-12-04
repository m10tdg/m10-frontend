// src/shared/stores/app-store.ts
import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { AppState } from './types'

interface AppStore extends AppState {
  // Actions
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  clearError: () => void
  setTheme: (theme: 'light' | 'dark') => void
  toggleTheme: () => void
}

type Theme = AppState['theme']
const THEME_KEY = 'm10-theme'

// index.html sets data-theme before first paint; read it back as the initial value.
const readTheme = (): Theme => {
  if (typeof document === 'undefined') return 'dark'
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'
}

const applyTheme = (theme: Theme) => {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.setAttribute('data-theme', theme)
  root.style.colorScheme = theme
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Storage can be unavailable (private mode); the theme still applies for this visit.
  }
}

const initialState: AppState = {
  isLoading: false,
  error: null,
  theme: readTheme(),
}

export const useAppStore = create<AppStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      setLoading: (loading) => set({ isLoading: loading }),

      setError: (error) => set({ error }),

      clearError: () => set({ error: null }),

      setTheme: (theme) => {
        applyTheme(theme)
        set({ theme })
      },

      toggleTheme: () => {
        const next = get().theme === 'light' ? 'dark' : 'light'
        applyTheme(next)
        set({ theme: next })
      },
    }),
    { name: 'app-store' }
  )
)