"use client"

import type React from "react"

import { useEffect } from "react"
import { useAuth, type User } from "@/lib/auth"

// This component would normally handle things like theme providers,
// authentication state persistence, etc.
export function Providers({ children }: { children: React.ReactNode }) {
  const { setUser } = useAuth()

  useEffect(() => {
    // Check for existing session on page load
    const checkAuth = async () => {
      try {
        // In a real app, this would be an API call to validate the session
        // For demo purposes, we'll check localStorage
        const storedUser = localStorage.getItem("user")
        if (storedUser) {
          const user = JSON.parse(storedUser) as User
          setUser(user)
        }
      } catch (error) {
        console.error("Failed to restore auth session:", error)
      }
    }

    checkAuth()
  }, [setUser])

  // Subscribe to auth changes and persist to localStorage
  useEffect(() => {
    const unsubscribe = useAuth.subscribe((state) => {
      if (state.user) {
        localStorage.setItem("user", JSON.stringify(state.user))
      } else {
        localStorage.removeItem("user")
      }
    })

    return unsubscribe
  }, [])

  return <>{children}</>
}
