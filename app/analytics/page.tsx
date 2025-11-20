"use client"

import { useState, useEffect } from "react"
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns"
import { Header } from "@/components/header"
import { LoginModal } from "@/components/login-modal"
import { useAuth } from "@/lib/auth"
import { getTimeEntries, getBudgets, getInvoices } from "@/lib/api"
import type { TimeEntry, Budget, Invoice } from "@/types"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"

export default function AnalyticsPage() {
  const { isAuthenticated, user } = useAuth()
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([])
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) return

    const fetchAnalyticsData = async () => {
      setIsLoading(true)
      try {
        const last3Months = Array.from({ length: 3 }, (_, i) => {
          const date = subMonths(new Date(), 2 - i)
          return {
            desde: format(startOfMonth(date), "yyyy-MM-dd"),
            hasta: format(endOfMonth(date), "yyyy-MM-dd"),
          }
        })

        const entriesPromises = last3Months.map((month) =>
          getTimeEntries({
            desde: month.desde,
            hasta: month.hasta,
            person: user?.id,
          }),
        )

        const [entriesData, budgetsData, invoicesData] = await Promise.all([
          Promise.all(entriesPromises).then((results) => results.flat()),
          getBudgets(),
          getInvoices(),
        ])

        setTimeEntries(entriesData)
        setBudgets(budgetsData)
        setInvoices(invoicesData)
      } catch (error) {
        console.error("Error fetching analytics data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchAnalyticsData()
  }, [isAuthenticated, user?.id])

  if (!isAuthenticated) {
    return (
      <>
        <Header />
        <main className="h-[calc(100vh-64px)] flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <p className="text-gray-600">Sign in to view analytics</p>
            <button
              onClick={() => setShowLoginModal(true)}
              className="px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90"
            >
              Sign In
            </button>
          </div>
        </main>
        <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
      </>
    )
  }

  // Calculate monthly data for charts
  const monthlyData = Array.from({ length: 3 }, (_, i) => {
    const date = subMonths(new Date(), 2 - i)
    const monthStart = startOfMonth(date)
    const monthEnd = endOfMonth(date)

    const monthEntries = timeEntries.filter((entry) => {
      const entryDate = new Date(entry.startTime)
      return entryDate >= monthStart && entryDate <= monthEnd
    })

    const totalHours = monthEntries.reduce((sum, entry) => {
      const start = new Date(entry.startTime)
      const end = new Date(entry.endTime)
      const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60)
      return sum + hours
    }, 0)

    const monthBudgets = budgets.filter((b) => {
      const budgetStart = new Date(b.startDate)
      const budgetEnd = new Date(b.endDate)
      return budgetStart <= monthEnd && budgetEnd >= monthStart
    })

    const totalSpent = monthBudgets.reduce((sum, b) => sum + (b.spent || 0), 0)

    return {
      month: format(date, "MMM"),
      hours: Math.round(totalHours * 10) / 10,
      spent: totalSpent,
    }
  })

  // Budget status breakdown
  const budgetStatusData = [
    {
      name: "On Track",
      value: budgets.filter((b) => b.status === "on-track").length,
      fill: "#22c55e",
    },
    {
      name: "Warning",
      value: budgets.filter((b) => b.status === "warning").length,
      fill: "#f97316",
    },
    {
      name: "Exceeded",
      value: budgets.filter((b) => b.status === "exceeded").length,
      fill: "#ef4444",
    },
  ]

  // Invoice status breakdown
  const invoiceStatusData = [
    {
      name: "Paid",
      value: invoices.filter((i) => i.status === "paid").length,
      fill: "#22c55e",
    },
    {
      name: "Sent",
      value: invoices.filter((i) => i.status === "sent").length,
      fill: "#3b82f6",
    },
    {
      name: "Overdue",
      value: invoices.filter((i) => i.status === "overdue").length,
      fill: "#ef4444",
    },
  ]

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="p-6 h-[calc(100vh-64px)] overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
            <p className="text-gray-600 mt-2">Track time, budgets, and invoices insights</p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-gray-500">Loading analytics data...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Hours Tracked Chart */}
              <div className="toggl-card p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Hours Tracked</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "0.5rem",
                      }}
                    />
                    <Bar dataKey="hours" fill="#1c8996" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Spending Trend Chart */}
              <div className="toggl-card p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Budget Spending Trend</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "0.5rem",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="spent"
                      stroke="#1c8996"
                      strokeWidth={2}
                      dot={{ fill: "#1c8996", r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Budget Status */}
              <div className="toggl-card p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Budget Status</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={budgetStatusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {budgetStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Invoice Status */}
              <div className="toggl-card p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Invoice Status</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={invoiceStatusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {invoiceStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Summary Stats */}
              <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="toggl-card p-4">
                  <p className="text-sm text-gray-600">Total Hours</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {monthlyData.reduce((sum, m) => sum + m.hours, 0).toFixed(1)}h
                  </p>
                </div>
                <div className="toggl-card p-4">
                  <p className="text-sm text-gray-600">Total Spent</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    ${monthlyData.reduce((sum, m) => sum + (m.spent || 0), 0).toLocaleString()}
                  </p>
                </div>
                <div className="toggl-card p-4">
                  <p className="text-sm text-gray-600">Active Budgets</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{budgets.length}</p>
                </div>
                <div className="toggl-card p-4">
                  <p className="text-sm text-gray-600">Total Invoices</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{invoices.length}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
