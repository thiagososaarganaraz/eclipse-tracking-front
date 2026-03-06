"use client"

import { InsightCard } from "@/components/insight-card"
import { Card } from "@/components/ui/card"
import { LucideIcon } from "lucide-react"

interface InsightsSectionProps {
  title: string
  description: string
  items: string[]
  icon: LucideIcon
  isEmpty: boolean
  emptyMessage: string
  variant: "insights" | "risks" | "recommendations"
}

const variantConfig = {
  insights: {
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    titleColor: "text-blue-900",
    descColor: "text-blue-700",
    iconColor: "text-blue-600"
  },
  risks: {
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    titleColor: "text-red-900",
    descColor: "text-red-700",
    iconColor: "text-red-600"
  },
  recommendations: {
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    titleColor: "text-green-900",
    descColor: "text-green-700",
    iconColor: "text-green-600"
  }
}

export function InsightsSection({
  title,
  description,
  items,
  icon: Icon,
  isEmpty,
  emptyMessage,
  variant
}: InsightsSectionProps) {
  const config = variantConfig[variant]

  return (
    <Card className={`${config.bgColor} border ${config.borderColor} p-6 rounded-xl`}>
      <div className="flex items-start gap-3 mb-4">
        <Icon className={`w-6 h-6 ${config.iconColor} flex-shrink-0 mt-1`} />
        <div className="flex-1">
          <h2 className={`text-xl font-semibold ${config.titleColor}`}>{title}</h2>
          <p className={`text-sm ${config.descColor} mt-1`}>{description}</p>
        </div>
      </div>

      {isEmpty ? (
        <div className="text-center py-8">
          <p className={`text-sm ${config.descColor}`}>{emptyMessage}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => (
            <InsightCard
              key={index}
              content={item}
              type={variant}
            />
          ))}
        </div>
      )}
    </Card>
  )
}
