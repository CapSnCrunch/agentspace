import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: number
  login: string
  name: string | null
  email: string | null
  avatar_url: string
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  login: () => Promise<void>
  logout: () => Promise<void>
  setUser: (user: User | null) => void
  setError: (error: string | null) => void
  checkAuth: () => Promise<void>
  setupAuthCallback: () => () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (): Promise<void> => {
        set({ isLoading: true, error: null })
        try {
          // This opens GitHub OAuth in the browser
          // The callback will be handled by setupAuthCallback
          await window.api.github.login()
          // Don't set isLoading to false here - wait for callback
        } catch (error) {
          console.error('Login failed:', error)
          set({
            isLoading: false,
            error: error instanceof Error ? error.message : 'Login failed'
          })
        }
      },

      logout: async (): Promise<void> => {
        try {
          await window.api.github.logout()
          set({ user: null, isAuthenticated: false, error: null })
        } catch (error) {
          console.error('Logout failed:', error)
        }
      },

      setUser: (user): void => {
        set({ user, isAuthenticated: !!user, isLoading: false })
      },

      setError: (error): void => {
        set({ error, isLoading: false })
      },

      checkAuth: async (): Promise<void> => {
        try {
          const isAuthenticated = await window.api.github.isAuthenticated()
          if (isAuthenticated) {
            const user = await window.api.github.getUser()
            set({ user, isAuthenticated: true })
          } else {
            set({ user: null, isAuthenticated: false })
          }
        } catch (error) {
          console.error('Auth check failed:', error)
          set({ user: null, isAuthenticated: false })
        }
      },

      setupAuthCallback: (): (() => void) => {
        // Listen for OAuth callback from main process
        const unsubscribe = window.api.github.onAuthCallback((result) => {
          if (result.success && result.user) {
            set({
              user: result.user,
              isAuthenticated: true,
              isLoading: false,
              error: null
            })
          } else {
            set({
              isLoading: false,
              error: result.error || 'Authentication failed'
            })
          }
        })
        return unsubscribe
      }
    }),
    {
      name: 'agentspace-auth',
      partialize: (state) => ({
        // Only persist user data, not loading/error states
        user: state.user,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
)
