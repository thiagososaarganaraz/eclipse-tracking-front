import type { Budget, Invoice, Team, TeamMember, Availability } from "@/types"

/**
 * Utility functions for shared data operations across modules
 */

/**
 * Calculate team budget allocation based on members and their assigned budgets
 */
export function calculateTeamBudgetAllocation(
  team: Team,
  budgets: Budget[],
): {
  totalBudget: number
  totalSpent: number
  budgetPercentage: number
  memberCount: number
  budgetPerMember: number
} {
  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0)
  const totalSpent = budgets.reduce((sum, b) => sum + (b.spent || 0), 0)
  const budgetPercentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0
  const memberCount = team.members?.length || 0
  const budgetPerMember = memberCount > 0 ? totalBudget / memberCount : 0

  return {
    totalBudget,
    totalSpent,
    budgetPercentage,
    memberCount,
    budgetPerMember,
  }
}

/**
 * Get team members' availability for a specific date range
 */
export function getTeamAvailabilityByDateRange(
  teamMembers: TeamMember[],
  availability: Availability[],
  startDate: Date,
  endDate: Date,
): Map<string, Availability[]> {
  const availabilityMap = new Map<string, Availability[]>()

  teamMembers.forEach((member) => {
    const memberAvailability = availability.filter((a) => {
      const availDate = new Date(a.date)
      return a.teamMemberId === member.id && availDate >= startDate && availDate <= endDate
    })
    availabilityMap.set(member.id, memberAvailability)
  })

  return availabilityMap
}

/**
 * Calculate invoice aging and overdue information
 */
export function analyzeInvoiceAging(invoices: Invoice[]): {
  current: Invoice[]
  overdue: Invoice[]
  paid: Invoice[]
  daysOverdue: Map<string, number>
} {
  const now = new Date()
  const current: Invoice[] = []
  const overdue: Invoice[] = []
  const paid: Invoice[] = []
  const daysOverdue = new Map<string, number>()

  invoices.forEach((invoice) => {
    if (invoice.status === "paid") {
      paid.push(invoice)
    } else if (invoice.status === "overdue") {
      overdue.push(invoice)
      const days = Math.floor((now.getTime() - new Date(invoice.dueDate).getTime()) / (1000 * 60 * 60 * 24))
      daysOverdue.set(invoice.id, days)
    } else {
      current.push(invoice)
    }
  })

  return {
    current,
    overdue,
    paid,
    daysOverdue,
  }
}

/**
 * Calculate member billable hours and cost
 */
export function calculateMemberCost(
  member: TeamMember,
  budgets: Budget[],
  invoices: Invoice[],
): {
  allocatedBudget: number
  spentAmount: number
  billableAmount: number
  costPerMember: number
} {
  // Get budgets related to this team member
  const memberBudgets = budgets.filter((b) => b.teamId)
  const allocatedBudget = memberBudgets.reduce((sum, b) => sum + b.amount, 0)
  const spentAmount = memberBudgets.reduce((sum, b) => sum + (b.spent || 0), 0)

  // Get invoices that might be related to this member's work
  const memberInvoices = invoices.filter((i) => i.teamId)
  const billableAmount = memberInvoices
    .filter((i) => i.status === "paid" || i.status === "sent")
    .reduce((sum, i) => sum + i.total, 0)

  const costPerMember = memberBudgets.length > 0 ? allocatedBudget / memberBudgets.length : 0

  return {
    allocatedBudget,
    spentAmount,
    billableAmount,
    costPerMember,
  }
}

/**
 * Get budget alerts for team members
 */
export function generateBudgetAlerts(budgets: Budget[]): Array<{
  budgetId: string
  budgetName: string
  severity: "info" | "warning" | "critical"
  message: string
  percentage: number
}> {
  return budgets
    .map((budget) => {
      const percentage = ((budget.spent || 0) / budget.amount) * 100
      let severity: "info" | "warning" | "critical" = "info"
      let message = ""

      if (percentage >= 100) {
        severity = "critical"
        message = `Budget "${budget.name}" has exceeded its limit by ${(percentage - 100).toFixed(0)}%`
      } else if ((budget.alertThreshold ?? 80) > 0 && percentage >= (budget.alertThreshold ?? 80)) {
        severity = "warning"
        message = `Budget "${budget.name}" is at ${percentage.toFixed(0)}% of allocated amount`
      } else {
        message = `Budget "${budget.name}" is on track`
      }

      return {
        budgetId: budget.id,
        budgetName: budget.name,
        severity,
        message,
        percentage,
      }
    })
    .filter((alert) => alert.severity !== "info")
}

/**
 * Export team data as CSV for reporting
 */
export function exportTeamDataToCSV(team: Team, budgets: Budget[], invoices: Invoice[]): string {
  const headers = [
    "Team Name",
    "Member Name",
    "Email",
    "Role",
    "Total Budgets",
    "Total Spent",
    "Invoice Count",
    "Total Invoiced",
  ]

  const rows = (team.members || []).map((member) => {
    const memberBudgets = budgets.filter((b) => b.teamId === team.id)
    const memberInvoices = invoices.filter((i) => i.teamId === team.id)

    return [
      team.name,
      member.name,
      member.email,
      member.role,
      memberBudgets.reduce((sum, b) => sum + b.amount, 0),
      memberBudgets.reduce((sum, b) => sum + (b.spent || 0), 0),
      memberInvoices.length,
      memberInvoices.reduce((sum, i) => sum + i.total, 0),
    ]
  })

  const csv = [headers, ...rows].map((row) => row.join(",")).join("\n")
  return csv
}
