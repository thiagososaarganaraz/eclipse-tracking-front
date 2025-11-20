"use client"
import { DollarSign, TrendingUp, AlertCircle, FileText, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import type { BillingMetrics, Budget, Invoice } from "@/types"

interface BillingDashboardProps {
  metrics: BillingMetrics | null
  budgets: Budget[]
  invoices: Invoice[]
  isLoading: boolean
  isAuthenticated: boolean
  onViewBudgets: () => void
  onViewInvoices: () => void
  onCreateInvoice: () => void
  onShowLoginModal: () => void
}

export function BillingDashboard({
  metrics,
  budgets,
  invoices,
  isLoading,
  isAuthenticated,
  onViewBudgets,
  onViewInvoices,
  onCreateInvoice,
  onShowLoginModal,
}: BillingDashboardProps) {
  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-6">
        <DollarSign className="h-12 w-12 text-gray-400" />
        <p className="text-gray-600">Sign in to manage billing</p>
        <Button onClick={onShowLoginModal}>Sign In</Button>
      </div>
    )
  }

  const pendingInvoices = invoices.filter((i) => i.status === "sent").length
  const overdueInvoices = invoices.filter((i) => i.status === "overdue").length
  const budgetsExceeded = budgets.filter((b) => b.status === "exceeded").length

  return (
    <div className="flex flex-col h-full p-6 gap-6 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Billing & Budgets</h1>
          <p className="text-gray-600 mt-1">Manage invoices and track spending</p>
        </div>
        <Button onClick={onCreateInvoice} className="gap-2 bg-accent hover:bg-accent/90">
          <Plus className="h-4 w-4" />
          New Invoice
        </Button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Total Revenue</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">${metrics?.totalRevenue.toLocaleString() || "0"}</p>
            </div>
            <DollarSign className="h-10 w-10 text-green-500" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Net Profit</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">${metrics?.netProfit.toLocaleString() || "0"}</p>
            </div>
            <TrendingUp className="h-10 w-10 text-blue-500" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Pending Invoices</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{pendingInvoices}</p>
              {overdueInvoices > 0 && <p className="text-xs text-red-600 mt-1">{overdueInvoices} overdue</p>}
            </div>
            <FileText className="h-10 w-10 text-orange-500" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Budgets</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{budgets.length}</p>
              {budgetsExceeded > 0 && <p className="text-xs text-red-600 mt-1">{budgetsExceeded} exceeded</p>}
            </div>
            <AlertCircle className="h-10 w-10 text-red-500" />
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-6 cursor-pointer hover:shadow-md transition" onClick={onViewBudgets}>
          <h3 className="font-semibold text-gray-900 mb-4">Active Budgets</h3>
          {isLoading ? (
            <p className="text-gray-500">Loading...</p>
          ) : budgets.length === 0 ? (
            <p className="text-gray-500">No budgets yet</p>
          ) : (
            <div className="space-y-3">
              {budgets.slice(0, 3).map((budget) => (
                <div key={budget.id} className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{budget.name}</p>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                      <div
                        className={`h-2 rounded-full transition ${
                          budget.status === "exceeded"
                            ? "bg-red-500"
                            : budget.status === "warning"
                              ? "bg-orange-500"
                              : "bg-green-500"
                        }`}
                        style={{ width: `${Math.min(((budget.spent || 0) / budget.amount) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                  <p className="text-xs text-gray-600 ml-3 min-w-fit">
                    ${budget.spent || 0} / ${budget.amount}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6 cursor-pointer hover:shadow-md transition" onClick={onViewInvoices}>
          <h3 className="font-semibold text-gray-900 mb-4">Recent Invoices</h3>
          {isLoading ? (
            <p className="text-gray-500">Loading...</p>
          ) : invoices.length === 0 ? (
            <p className="text-gray-500">No invoices yet</p>
          ) : (
            <div className="space-y-3">
              {invoices.slice(0, 3).map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{invoice.invoiceNumber}</p>
                    <p className="text-xs text-gray-600">{invoice.clientName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">${invoice.total}</p>
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded ${
                        invoice.status === "paid"
                          ? "bg-green-100 text-green-800"
                          : invoice.status === "overdue"
                            ? "bg-red-100 text-red-800"
                            : invoice.status === "sent"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
