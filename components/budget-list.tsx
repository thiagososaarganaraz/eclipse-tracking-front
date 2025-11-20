"use client"
import { Plus, Edit2, Trash2, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Budget } from "@/types"

interface BudgetListProps {
  budgets: Budget[]
  isLoading: boolean
  onAddBudget: () => void
  onEditBudget: (budget: Budget) => void
  onDeleteBudget: (id: string) => void
}

const statusConfig = {
  "on-track": { bg: "bg-green-100", text: "text-green-800" },
  warning: { bg: "bg-orange-100", text: "text-orange-800" },
  exceeded: { bg: "bg-red-100", text: "text-red-800" },
}

export function BudgetList({ budgets, isLoading, onAddBudget, onEditBudget, onDeleteBudget }: BudgetListProps) {
  return (
    <div className="flex flex-col h-full p-6 gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Budgets</h1>
          <p className="text-gray-600 mt-1">Track and manage project budgets</p>
        </div>
        <Button onClick={onAddBudget} className="gap-2 bg-accent hover:bg-accent/90">
          <Plus className="h-4 w-4" />
          New Budget
        </Button>
      </div>

      {/* Budgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-500">Loading budgets...</p>
          </div>
        ) : budgets.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center gap-4 py-12">
            <TrendingUp className="h-12 w-12 text-gray-300" />
            <p className="text-gray-500">No budgets yet. Create one to get started.</p>
          </div>
        ) : (
          budgets.map((budget) => {
            const spentPercentage = Math.min(((budget.spent || 0) / budget.amount) * 100, 100)
            return (
              <Card key={budget.id} className="p-6 hover:shadow-md transition">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-gray-900">{budget.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {budget.period ? (budget.period.charAt(0).toUpperCase() + budget.period.slice(1)) : "Monthly"} Budget
                    </p>
                  </div>
                  <Badge
                    className={`${statusConfig[budget.status as keyof typeof statusConfig]?.bg} ${statusConfig[budget.status as keyof typeof statusConfig]?.text}`}
                  >
                    {budget.status.charAt(0).toUpperCase() + budget.status.slice(1)}
                  </Badge>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-gray-600">Spent</p>
                    <p className="text-sm font-semibold text-gray-900">{spentPercentage.toFixed(0)}%</p>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className={`h-3 rounded-full transition ${
                        budget.status === "exceeded"
                          ? "bg-red-500"
                          : budget.status === "warning"
                            ? "bg-orange-500"
                            : "bg-green-500"
                      }`}
                      style={{ width: `${spentPercentage}%` }}
                    />
                  </div>
                </div>

                {/* Budget Info */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div>
                    <p className="text-xs text-gray-600">Allocated</p>
                    <p className="text-lg font-bold text-gray-900">${budget.amount?.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Spent</p>
                    <p className="text-lg font-bold text-gray-900">${budget.spent?.toLocaleString()}</p>
                  </div>
                </div>

                {/* Remaining */}
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-600">Remaining</p>
                  <p
                    className={`text-lg font-bold ${(budget.spent || 0) > budget.amount ? "text-red-600" : "text-green-600"}`}
                  >
                    ${Math.max(0, budget.amount - (budget.spent || 0)).toLocaleString()}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 bg-transparent"
                    onClick={() => onEditBudget(budget)}
                  >
                    <Edit2 className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50 bg-transparent"
                    onClick={() => onDeleteBudget(budget.id)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
