"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { BillingDashboard } from "@/components/billing-dashboard"
import { BudgetList } from "@/components/budget-list"
import { InvoiceList } from "@/components/invoice-list"
import { LoginModal } from "@/components/login-modal"
import { AIIndicator } from "@/components/ai-indicator"
import { useAuth } from "@/lib/auth"
import { getBudgets, getInvoices, deleteBudget, deleteInvoice, getBillingMetrics } from "@/lib/api"
import type { Budget, Invoice, BillingMetrics } from "@/types"

export default function BillingPage() {
  const { isAuthenticated, user } = useAuth()
  const [view, setView] = useState<"dashboard" | "budgets" | "invoices">("dashboard")
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [metrics, setMetrics] = useState<BillingMetrics | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)

  const fetchBillingData = async () => {
    if (!isAuthenticated || !user?.id) return

    setIsLoading(true)
    try {
      const [budgetsData, invoicesData, metricsData] = await Promise.all([
        getBudgets(),
        getInvoices(),
        getBillingMetrics(user.id),
      ])

      setBudgets(budgetsData)
      setInvoices(invoicesData)
      setMetrics(metricsData)
    } catch (error) {
      console.error("Error fetching billing data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      fetchBillingData()
    }
  }, [isAuthenticated, user?.id])

  const handleDeleteBudget = async (id: string) => {
    try {
      await deleteBudget(id)
      setBudgets((prev) => prev.filter((b) => b.id !== id))
    } catch (error) {
      console.error("Error deleting budget:", error)
    }
  }

  const handleDeleteInvoice = async (id: string) => {
    try {
      await deleteInvoice(id)
      setInvoices((prev) => prev.filter((i) => i.id !== id))
    } catch (error) {
      console.error("Error deleting invoice:", error)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="h-[calc(100vh-64px)]">
        {view === "dashboard" && (
          <BillingDashboard
            metrics={metrics}
            budgets={budgets}
            invoices={invoices}
            isLoading={isLoading}
            isAuthenticated={isAuthenticated}
            onViewBudgets={() => setView("budgets")}
            onViewInvoices={() => setView("invoices")}
            onCreateInvoice={() => setView("invoices")}
            onShowLoginModal={() => setShowLoginModal(true)}
          />
        )}

        {view === "budgets" && (
          <BudgetList
            budgets={budgets}
            isLoading={isLoading}
            onAddBudget={() => {}}
            onEditBudget={() => {}}
            onDeleteBudget={handleDeleteBudget}
          />
        )}

        {view === "invoices" && (
          <InvoiceList
            invoices={invoices}
            isLoading={isLoading}
            onAddInvoice={() => {}}
            onViewInvoice={() => {}}
            onEditInvoice={() => {}}
            onDeleteInvoice={handleDeleteInvoice}
          />
        )}
      </main>

      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
      <AIIndicator context="billing" position="top-right" variant="badge" />
    </div>
  )
}
