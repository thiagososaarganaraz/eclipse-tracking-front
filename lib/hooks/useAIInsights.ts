"use client"

import { useState, useEffect, useCallback } from "react"
import { AIInsightsDto } from "@/types/index"
import { generateMockInsights } from "@/lib/mock-insights"
import { useAuth } from "@/lib/auth"

export interface UseAIInsightsReturn {
  data: AIInsightsDto | null
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

/**
 * Custom hook for fetching AI insights
 * Currently uses mock data, will switch to real API when endpoint is available
 */
export function useAIInsights(): UseAIInsightsReturn {
  const { isAuthenticated } = useAuth()
  const [data, setData] = useState<AIInsightsDto | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  /**
   * Fetch insights from API or use mock data
   * Mock data includes: insights, risks, recommendations with variety and random elements
   */
  const fetchInsights = useCallback(async () => {
    if (!isAuthenticated) {
      setError("Authentication required")
      return
    }

    setLoading(true)
    setError(null)

    try {
      // TODO: Replace with real API call when /api/insights endpoint is available
      // const response = await fetch('/api/insights', {
      //   headers: { 'Authorization': `Bearer ${token}` }
      // })
      // if (!response.ok) throw new Error('Failed to fetch insights')
      // const insightsData = await response.json()
      
      // For now, use mock data
      const insightsData = generateMockInsights()
      setData(insightsData)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch insights"
      setError(errorMessage)
      console.error("Error fetching insights:", err)
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated])

  // Auto-fetch on mount
  useEffect(() => {
    fetchInsights()
  }, [fetchInsights])

  const refresh = useCallback(async () => {
    await fetchInsights()
  }, [fetchInsights])

  return {
    data,
    loading,
    error,
    refresh
  }
}
