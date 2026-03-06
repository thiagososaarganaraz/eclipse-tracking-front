"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { LoginModal } from "@/components/login-modal"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth"
import { useAIInsights } from "@/lib/hooks/useAIInsights"
import { InsightsSection } from "@/components/insights-section"
import { Lightbulb, AlertTriangle, CheckCircle, RefreshCw, AlertCircle } from "lucide-react"

export default function AIInsightsPage() {
  const { isAuthenticated } = useAuth()
  const { data, loading, error, refresh } = useAIInsights()
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)

  if (!isAuthenticated) {
    return (
      <>
        <Header />
        <main className="h-[calc(100vh-64px)] flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <p className="text-gray-600">Sign in to view AI insights</p>
            <button
              onClick={() => setShowLoginModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Sign In
            </button>
          </div>
        </main>
        <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
      </>
    )
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await refresh()
    setIsRefreshing(false)
  }

  return (
    <>
      <Header />
      <main className="flex-1 bg-gradient-to-b from-gray-50 to-gray-100 min-h-[calc(100vh-64px)]">
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Lightbulb className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">AI Insights</h1>
                <p className="text-gray-600 text-sm mt-1">
                  {data?.period && `Data from ${data.period}`}
                </p>
              </div>
            </div>
            <Button
              onClick={handleRefresh}
              disabled={isRefreshing || loading}
              className="flex items-center gap-2"
              variant="outline"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
              {isRefreshing ? "Generating..." : "Regenerate Insights"}
            </Button>
          </div>

          {/* Error State */}
          {error && (
            <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-lg flex items-gap gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-900">Error loading insights</p>
                <p className="text-red-700 text-sm mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading && !data && (
            <div className="flex items-center justify-center h-96">
              <div className="text-center">
                <div className="inline-block">
                  <div className="w-12 h-12 rounded-full border-4 border-gray-200 border-t-blue-600 animate-spin mx-auto mb-4" />
                </div>
                <p className="text-gray-600">Loading AI insights...</p>
              </div>
            </div>
          )}

          {/* Content Grid */}
          {data && !loading && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Insights Column */}
              <div className="lg:sticky lg:top-20 lg:h-fit">
                <InsightsSection
                  title="Insights"
                  description="Key findings from your data"
                  items={data.insights}
                  icon={Lightbulb}
                  isEmpty={data.insights.length === 0}
                  emptyMessage="No insights available yet"
                  variant="insights"
                />
              </div>

              {/* Risks Column */}
              <div className="lg:sticky lg:top-20 lg:h-fit">
                <InsightsSection
                  title="Risks"
                  description="Potential issues to address"
                  items={data.risks}
                  icon={AlertTriangle}
                  isEmpty={data.risks.length === 0}
                  emptyMessage="No risks identified"
                  variant="risks"
                />
              </div>

              {/* Recommendations Column */}
              <div className="lg:sticky lg:top-20 lg:h-fit">
                <InsightsSection
                  title="Recommendations"
                  description="Suggested actions to improve"
                  items={data.recommendations}
                  icon={CheckCircle}
                  isEmpty={data.recommendations.length === 0}
                  emptyMessage="No recommendations yet"
                  variant="recommendations"
                />
              </div>
            </div>
          )}

          {/* Footer Info */}
          {data && (
            <div className="mt-8 text-center text-sm text-gray-600">
              <p>
                Insights generated on{" "}
                {new Date(data.generatedAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </p>
              <p className="mt-2">
                AI insights are generated based on your project and team metrics. Refresh to get updated analysis.
              </p>
            </div>
          )}
        </div>
      </main>
      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </>
  )
}
