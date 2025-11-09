"use client"

import { AlertCircle, TrendingDown, Zap } from "lucide-react"
import { Alert } from "@/components/ui/alert"

interface IntegrationAlertProps {
  type: "budget_exceeded" | "invoice_overdue" | "member_unavailable" | "budget_warning"
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}

export function IntegrationAlert({ type, title, description, actionLabel, onAction }: IntegrationAlertProps) {
  const alertConfig = {
    budget_exceeded: {
      icon: <TrendingDown className="h-4 w-4" />,
      className: "border-red-200 bg-red-50",
    },
    invoice_overdue: {
      icon: <AlertCircle className="h-4 w-4" />,
      className: "border-orange-200 bg-orange-50",
    },
    member_unavailable: {
      icon: <AlertCircle className="h-4 w-4" />,
      className: "border-yellow-200 bg-yellow-50",
    },
    budget_warning: {
      icon: <Zap className="h-4 w-4" />,
      className: "border-amber-200 bg-amber-50",
    },
  }

  const config = alertConfig[type]

  return (
    <Alert className={config.className}>
      <div className="flex items-start gap-3">
        {config.icon}
        <div className="flex-1">
          <p className="font-semibold text-sm">{title}</p>
          <p className="text-sm text-gray-600 mt-1">{description}</p>
          {actionLabel && onAction && (
            <button onClick={onAction} className="text-sm font-medium text-accent hover:underline mt-2">
              {actionLabel}
            </button>
          )}
        </div>
      </div>
    </Alert>
  )
}
