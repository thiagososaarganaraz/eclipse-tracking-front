import { create } from "zustand"

export type User = {
  id: string
  name: string
  email: string
  avatar?: string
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
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null })
    try {
      // In a real app, this would be an API call to your backend
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Failed to login")
      }

      const user = await response.json()
      set({ user, isAuthenticated: true, isLoading: false })
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "An unknown error occurred",
        isLoading: false,
      })
    }
  },

  loginWithGoogle: async () => {
    set({ isLoading: true, error: null })
    try {
      // In a real implementation, this would redirect to Google OAuth
      // For demo purposes, we'll simulate a successful login
      const mockUser: User = {
        id: "1",
        name: "Demo User",
        email: "demo@example.com",
        avatar: "/placeholder.svg?height=40&width=40",
      }

      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1000))

      set({ user: mockUser, isAuthenticated: true, isLoading: false })
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "An unknown error occurred",
        isLoading: false,
      })
    }
  },

  logout: () => {
    // In a real app, this would call your backend to invalidate the session
    set({ user: null, isAuthenticated: false })
  },

  resetPassword: async (email: string) => {
    set({ isLoading: true, error: null })
    try {
      // In a real app, this would be an API call to your backend
      await new Promise((resolve) => setTimeout(resolve, 1000))
      set({ isLoading: false })
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "An unknown error occurred",
        isLoading: false,
      })
    }
  },

  setUser: (user) => {
    set({ user, isAuthenticated: !!user })
  },
}))
