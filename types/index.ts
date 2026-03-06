// Tipos que coinciden con los mappers (Sin cambios)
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
  billable: boolean
  createdAt: Date
  updatedAt: Date
  color: string
}

// --- (INICIO) MODIFICACIONES ---

/**
 * CAMBIO: Cambiado a 'string' para ser compatible con el DTO de C#
 * (que usa "Member", "Manager", etc. como strings).
 */
export type TeamRole = string
// export type TeamRole = "admin" | "manager" | "collaborator" | "viewer"

export type TeamMember = {
  id: string
  teamId: string // AÑADIDO: Necesario para saber a qué equipo pertenece
  userId: string // AÑADIDO: Necesario para identificar al usuario
  name: string
  email: string
  avatar?: string
  role: TeamRole // Ahora es 'string'
  joinedAt: Date
}

export type Team = {
  id: string
  name: string
  description?: string
  /**
   * CAMBIO: Hecho opcional.
   * La API (`/api/Teams`) no devuelve los miembros;
   * estos deben cargarse por separado.
   */
  members?: TeamMember[]
  createdAt: Date
  createdBy: string
}

export type AvailabilityType = 'full' | 'partial' | 'vacation' | 'sick' | 'training' | 'custom'

export type Availability = {
  id: string
  teamMemberId: string // Esto se mapea desde 'UserId' en el backend
  date: Date
  /**
   * CAMBIO: 'status' y 'notes' eliminados.
   * AÑADIDO: 'hours' para coincidir con el DTO 'ApiAvailability'
   * (que tiene 'hoursAvailable').
   */
  hours: number
  type?: AvailabilityType // Tipo de disponibilidad (completa, parcial, etc)
  notes?: string // Observaciones
  createdAt: Date
}

/**
 * CAMBIO: Este tipo ya no se usa, 'Budget.status' es un 'string'
 * (ej. "Active") que viene de la API.
 */
// export type BudgetStatus = "on-track" | "warning" | "exceeded"

export type Budget = {
  id: string
  /**
   * CAMBIO: Hecho opcional para coincidir con el DTO
   * (puede ser 'null' si está vinculado a un proyecto).
   */
  teamId?: string
  projectId?: string
  name: string
  amount: number
  /**
   * CAMBIO: Hechos opcionales.
   * La API de 'Budget' no devuelve estos campos.
   * Probablemente se calculen en el frontend.
   */
  spent?: number
  period?: "monthly" | "quarterly" | "annual"
  startDate: Date
  endDate: Date
  /**
   * CAMBIO: Tipo cambiado a 'string' para coincidir con el DTO
   * (ej. "Active", "Archived").
   */
  status: string
  alertThreshold?: number // Hecho opcional
  createdAt: Date
}

// --- (FIN) MODIFICACIONES ---

// Tipos no afectados por la nueva API (Sin cambios)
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

// AI Insights Types
export type AIInsightsDto = {
  insights: string[]
  risks: string[]
  recommendations: string[]
  generatedAt: string
  period: string
}