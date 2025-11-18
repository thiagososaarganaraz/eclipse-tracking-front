import { create } from "zustand"
import { persist } from "zustand/middleware"
import { login as apiLogin, register as apiRegister } from './api'

export type User = {
  id: string
  name: string
  email: string
  userName: string
  firstName?: string | null
  lastName?: string | null
  avatar?: string
  token?: string
  expiresAt?: string
}

type AuthState = {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<void>
  loginWithGoogle: () => Promise<void>
  logout: () => void
  resetPassword: (email: string) => Promise<void>
  setUser: (user: User | null) => void
  clearError: () => void
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null })
        try {
          // Simular llamada a API con delay
          await new Promise(resolve => setTimeout(resolve, 1500))
          
          // Usuario de demo - acepta cualquier email/password
          const demoUser: User = {
            id: "1",
            userName: email,
            name: email.split('@')[0], // Usar parte del email como nombre
            email: email,
            avatar: "/placeholder.svg?height=40&width=40",
            token: "demo-token-" + Date.now(),
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 días
          }

          set({ 
            user: demoUser, 
            isAuthenticated: true, 
            isLoading: false,
            error: null 
          })
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "An unknown error occurred"
          set({
            error: errorMessage,
            isLoading: false,
          })
          throw error
        }
      },

      loginWithGoogle: async () => {
        set({ isLoading: true, error: null })
        try {
          // Simular proceso de OAuth de Google
          await new Promise(resolve => setTimeout(resolve, 2000))
          
          // Usuario demo de Google
          const demoUser: User = {
            id: "google-1",
            userName: "Invitado",
            name: "Usuario Demo",
            email: "demo@example.com",
            avatar: "/placeholder.svg?height=40&width=40",
            token: "google-demo-token-" + Date.now(),
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
          }

          set({ 
            user: demoUser, 
            isAuthenticated: true, 
            isLoading: false,
            error: null 
          })
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "An unknown error occurred"
          set({
            error: errorMessage,
            isLoading: false,
          })
        }
      },

      logout: () => {
        set({ 
          user: null, 
          isAuthenticated: false,
          error: null,
          isLoading: false
        })
      },

      resetPassword: async (email: string) => {
        set({ isLoading: true, error: null })
        try {
          // Simular envío de email
          await new Promise(resolve => setTimeout(resolve, 1000))
          set({ isLoading: false })
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "An unknown error occurred"
          set({
            error: errorMessage,
            isLoading: false,
          })
        }
      },

      setUser: (user) => {
        set({ 
          user, 
          isAuthenticated: !!user,
          error: null 
        })
      },

      clearError: () => {
        set({ error: null })
      }
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({ 
        user: state.user,
        isAuthenticated: state.isAuthenticated 
      }),
    }
  )
)