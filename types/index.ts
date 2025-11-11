export type TimeEntry = {
  id: string
  projectId: string
  startTime: Date
  endTime: Date
  description: string
  createdAt: Date
  // updatedAt: Date
  billable: boolean
}

export type Project = {
  id: string
  name: string
  color: string
  billable: boolean
  createdAt: Date
  updatedAt: Date
}

export type TeamRole = "admin" | "manager" | "collaborator" | "viewer"

export type TeamMember = {
  id: string
  name: string
  email: string
  avatar?: string
  role: TeamRole
  joinedAt: Date
}

export type Team = {
  id: string
  name: string
  description?: string
  members: TeamMember[]
  createdAt: Date
  createdBy: string
}

export type Availability = {
  id: string
  teamMemberId: string
  date: Date
  status: "available" | "busy" | "out-of-office"
  notes?: string
  createdAt: Date
}

export type BudgetStatus = "on-track" | "warning" | "exceeded"

export type Budget = {
  id: string
  teamId: string
  projectId?: string
  name: string
  amount: number
  spent: number
  period: "monthly" | "quarterly" | "annual"
  startDate: Date
  endDate: Date
  status: BudgetStatus
  alertThreshold: number // percentage (e.g., 80)
  createdAt: Date
}

export type Invoice = {
  id: string
  teamId: string
  invoiceNumber: string
  clientName: string
  clientEmail: string
  amount: number
  tax: number
  total: number
  description: string
  issueDate: Date
  dueDate: Date
  paidDate?: Date
  status: "draft" | "sent" | "paid" | "overdue"
  items: InvoiceItem[]
  createdAt: Date
}

export type InvoiceItem = {
  id: string
  description: string
  quantity: number
  rate: number
  amount: number
}

export type BillingMetrics = {
  totalRevenue: number
  totalExpenses: number
  netProfit: number
  invoicesPending: number
  invoicesOverdue: number
  budgetsExceeded: number
}
