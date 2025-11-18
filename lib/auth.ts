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
  register: (userData: {
    userName: string
    email: string
    password: string
    firstName?: string
    lastName?: string
  }) => Promise<void>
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
          // Usar la API real - tu backend espera "username"
          const authResponse = await apiLogin({
            username: email, // Usar el email como username
            password
          })

          // Mapear la respuesta del backend a tu User type
          const user: User = {
            id: authResponse.id.toString(),
            name: authResponse.firstName && authResponse.lastName 
              ? `${authResponse.firstName} ${authResponse.lastName}`
              : authResponse.userName,
            userName: authResponse.userName,
            email: authResponse.email,
            firstName: authResponse.firstName,
            lastName: authResponse.lastName,
            token: authResponse.token,
            expiresAt: authResponse.expiresAt
          }

          set({ 
            user, 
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

      register: async (userData) => {
        set({ isLoading: true, error: null })
        try {
          const authResponse = await apiRegister(userData)

          const user: User = {
            id: authResponse.id.toString(),
            name: authResponse.firstName && authResponse.lastName 
              ? `${authResponse.firstName} ${authResponse.lastName}`
              : authResponse.userName,
            userName: authResponse.userName,
            email: authResponse.email,
            firstName: authResponse.firstName,
            lastName: authResponse.lastName,
            token: authResponse.token,
            expiresAt: authResponse.expiresAt
          }

          set({ 
            user, 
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
          // Redirigir al backend de Google OAuth
          // Asegúrate de tener esta ruta configurada en tu backend
          const googleAuthUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/Auth/google`
          window.location.href = googleAuthUrl
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "An unknown error occurred"
          set({
            error: errorMessage,
            isLoading: false,
          })
        }
      },

      logout: () => {
        // Limpiar el estado local
        set({ 
          user: null, 
          isAuthenticated: false,
          error: null,
          isLoading: false
        })
        // Opcional: llamar al endpoint de logout del backend si lo tienes
        // logout()
      },

      resetPassword: async (email: string) => {
        set({ isLoading: true, error: null })
        try {
          // Implementar cuando tengas el endpoint en el backend
          // await apiRequest('post', '/api/Auth/forgot-password', { email })
          await new Promise(resolve => setTimeout(resolve, 1000)) // Simular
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