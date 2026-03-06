"use client"

import { ChevronRight } from "lucide-react"
import { ContextualInsight } from "@/lib/mock-contextual-insights"

interface ContextualInsightCardProps {
  insight: ContextualInsight
  onAction?: () => void
}

const severityStyles = {
  info: {
    container: 'bg-blue-50 hover:bg-blue-100',
    border: 'border-l-4 border-blue-400',
    badge: 'bg-blue-100 text-blue-700'
  },
  warning: {
    container: 'bg-amber-50 hover:bg-amber-100',
    border: 'border-l-4 border-amber-400',
    badge: 'bg-amber-100 text-amber-700'
  },
  success: {
    container: 'bg-green-50 hover:bg-green-100',
    border: 'border-l-4 border-green-400',
    badge: 'bg-green-100 text-green-700'
  }
}

/**
 * Card component for displaying individual contextual insights
 */
export function ContextualInsightCard({ insight, onAction }: ContextualInsightCardProps) {
  const styles = severityStyles[insight.severity]

  return (
    <div
      onClick={onAction}
      className={`px-4 py-3 cursor-pointer transition-colors ${styles.container} ${styles.border} ${
        onAction ? 'group' : ''
      }`}
    >
      {/* Header with icon and title */}
      <div className="flex items-start gap-3">
        <span className="text-xl flex-shrink-0 mt-0.5">{insight.icon}</span>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-medium text-gray-900 text-sm leading-snug">{insight.title}</h4>
            {insight.actionable && (
              <span className={`text-xs font-semibold px-2 py-1 rounded whitespace-nowrap ${styles.badge}`}>
                Acción
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-gray-700 text-xs mt-1 leading-relaxed">{insight.description}</p>

          {/* Metric display */}
          {insight.relatedMetric && (
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-200">
              <span className="text-xs text-gray-600">{insight.relatedMetric}</span>
              <span className="text-xs font-semibold text-gray-900">{insight.relatedValue}</span>
            </div>
          )}
        </div>

        {/* Arrow icon for actionable insights */}
        {onAction && (
          <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 flex-shrink-0 mt-0.5 transition-colors" />
        )}
      </div>
    </div>
  )
}
