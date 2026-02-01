import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: string
  login: string
  name: string | null
  email: string | null
  avatar_url: string
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: () => Promise<void>
  logout: () => Promise<void>
  setUser: (user: User | null) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (): Promise<void> => {
        set({ isLoading: true })
        try {
          // For now, simulate a login - will be replaced with real GitHub OAuth
          // In production, this would call window.api.loginWithGithub()
          await new Promise((resolve) => setTimeout(resolve, 1000))

          // Mock user for development
          const mockUser: User = {
            id: '1',
            login: 'demo-user',
            name: 'Demo User',
            email: 'demo@example.com',
            avatar_url: 'https://github.com/ghost.png'
          }

          set({ user: mockUser, isAuthenticated: true, isLoading: false })
        } catch (error) {
          console.error('Login failed:', error)
          set({ isLoading: false })
        }
      },

      logout: async (): Promise<void> => {
        set({ user: null, isAuthenticated: false })
      },

      setUser: (user): void => {
        set({ user, isAuthenticated: !!user })
      }
    }),
    {
      name: 'agentspace-auth'
    }
  )
)
