"use client"

import { useState, useEffect, useCallback } from "react"
import { getContextualInsights, ContextualInsight, InsightContext } from "@/lib/mock-contextual-insights"
import { useAuth } from "@/lib/auth"

export interface UseContextualInsightsReturn {
  insights: ContextualInsight[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

/**
 * Custom hook for fetching contextual AI insights
 * Returns 1-2 relevant insights based on the current page context
 */
export function useContextualInsights(context: InsightContext): UseContextualInsightsReturn {
  const { isAuthenticated } = useAuth()
  const [insights, setInsights] = useState<ContextualInsight[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchContextInsights = useCallback(async () => {
    if (!isAuthenticated) {
      setError("Authentication required")
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      // Simulate async delay with randomization (like real API call)
      // Random delay between 200ms and 800ms for realistic behavior
      const randomDelay = Math.floor(Math.random() * (800 - 200 + 1)) + 200
      await new Promise(resolve => setTimeout(resolve, randomDelay))
      
      // Get contextual insights
      const contextInsights = getContextualInsights(context, 2)
      setInsights(contextInsights)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch insights"
      setError(errorMessage)
      console.error("Error fetching contextual insights:", err)
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated, context])

  // Auto-fetch on mount and when context changes
  useEffect(() => {
    fetchContextInsights()
  }, [fetchContextInsights])

  const refresh = useCallback(async () => {
    await fetchContextInsights()
  }, [fetchContextInsights])

  return {
    insights,
    loading,
    error,
    refresh
  }
}
