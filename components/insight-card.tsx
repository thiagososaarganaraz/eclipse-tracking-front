"use client"

import { Lightbulb, AlertTriangle, CheckCircle } from "lucide-react"

interface InsightCardProps {
  content: string
  type: "insights" | "risks" | "recommendations"
}

const typeConfig = {
  insights: {
    icon: Lightbulb,
    bgColor: "bg-blue-100",
    borderColor: "border-l-4 border-blue-500",
    textColor: "text-blue-900",
    iconColor: "text-blue-600"
  },
  risks: {
    icon: AlertTriangle,
    bgColor: "bg-red-100",
    borderColor: "border-l-4 border-red-500",
    textColor: "text-red-900",
    iconColor: "text-red-600"
  },
  recommendations: {
    icon: CheckCircle,
    bgColor: "bg-green-100",
    borderColor: "border-l-4 border-green-500",
    textColor: "text-green-900",
    iconColor: "text-green-600"
  }
}

export function InsightCard({ content, type }: InsightCardProps) {
  const config = typeConfig[type]
  const Icon = config.icon

  return (
    <div className={`${config.bgColor} ${config.borderColor} p-4 rounded-lg flex gap-3 transition-all hover:shadow-md`}>
      <Icon className={`w-5 h-5 ${config.iconColor} flex-shrink-0 mt-0.5`} />
      <p className={`text-sm ${config.textColor} leading-relaxed`}>{content}</p>
    </div>
  )
}
