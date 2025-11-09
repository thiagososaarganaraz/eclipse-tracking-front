import type { TimeEntry, Project, Team, TeamMember, Availability, Budget, Invoice, BillingMetrics } from "@/types"

const API_BASE_URL = "/api"

// Helper function for making API requests
async function fetchAPI<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`

  const defaultHeaders = {
    "Content-Type": "application/json",
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.message || `API request failed with status ${response.status}`)
  }

  return response.json()
}

// Time entries API
export async function getTimeEntries(params?: {
  person?: string
  project?: string
  desde?: string // from date
  hasta?: string // to date
}): Promise<TimeEntry[]> {
  const queryParams = new URLSearchParams()

  if (params?.person) queryParams.append("person", params.person)
  if (params?.project) queryParams.append("project", params.project)
  if (params?.desde) queryParams.append("desde", params.desde)
  if (params?.hasta) queryParams.append("hasta", params.hasta)

  const queryString = queryParams.toString()
  const endpoint = `/cargas${queryString ? `?${queryString}` : ""}`

  return fetchAPI<TimeEntry[]>(endpoint)
}

export async function createTimeEntry(entry: Omit<TimeEntry, "id" | "createdAt">): Promise<TimeEntry> {
  return fetchAPI<TimeEntry>("/carga", {
    method: "POST",
    body: JSON.stringify(entry),
  })
}

export async function updateTimeEntry(id: string, entry: Partial<TimeEntry>): Promise<TimeEntry> {
  return fetchAPI<TimeEntry>(`/carga/${id}`, {
    method: "PUT",
    body: JSON.stringify(entry),
  })
}

export async function deleteTimeEntry(id: string): Promise<void> {
  return fetchAPI<void>(`/carga/${id}`, {
    method: "DELETE",
  })
}

// Projects API (assuming the backend has this endpoint)
export async function getProjects(): Promise<Project[]> {
  return fetchAPI<Project[]>("/projects")
}

// Teams API
export async function getTeams(): Promise<Team[]> {
  return fetchAPI<Team[]>("/teams")
}

export async function getTeam(id: string): Promise<Team> {
  return fetchAPI<Team>(`/teams/${id}`)
}

export async function createTeam(team: Omit<Team, "id" | "createdAt" | "createdBy">): Promise<Team> {
  return fetchAPI<Team>("/teams", {
    method: "POST",
    body: JSON.stringify(team),
  })
}

export async function updateTeam(id: string, team: Partial<Team>): Promise<Team> {
  return fetchAPI<Team>(`/teams/${id}`, {
    method: "PUT",
    body: JSON.stringify(team),
  })
}

export async function deleteTeam(id: string): Promise<void> {
  return fetchAPI<void>(`/teams/${id}`, {
    method: "DELETE",
  })
}

// Team Members API
export async function addTeamMember(teamId: string, member: Omit<TeamMember, "id" | "joinedAt">): Promise<TeamMember> {
  return fetchAPI<TeamMember>(`/teams/${teamId}/members`, {
    method: "POST",
    body: JSON.stringify(member),
  })
}

export async function removeTeamMember(teamId: string, memberId: string): Promise<void> {
  return fetchAPI<void>(`/teams/${teamId}/members/${memberId}`, {
    method: "DELETE",
  })
}

export async function updateTeamMember(
  teamId: string,
  memberId: string,
  member: Partial<TeamMember>,
): Promise<TeamMember> {
  return fetchAPI<TeamMember>(`/teams/${teamId}/members/${memberId}`, {
    method: "PUT",
    body: JSON.stringify(member),
  })
}

// Availability API
export async function getAvailability(params?: {
  teamMemberId?: string
  startDate?: string
  endDate?: string
}): Promise<Availability[]> {
  const queryParams = new URLSearchParams()

  if (params?.teamMemberId) queryParams.append("teamMemberId", params.teamMemberId)
  if (params?.startDate) queryParams.append("startDate", params.startDate)
  if (params?.endDate) queryParams.append("endDate", params.endDate)

  const queryString = queryParams.toString()
  const endpoint = `/availability${queryString ? `?${queryString}` : ""}`

  return fetchAPI<Availability[]>(endpoint)
}

export async function updateAvailability(id: string, availability: Partial<Availability>): Promise<Availability> {
  return fetchAPI<Availability>(`/availability/${id}`, {
    method: "PUT",
    body: JSON.stringify(availability),
  })
}

export async function createAvailability(availability: Omit<Availability, "id" | "createdAt">): Promise<Availability> {
  return fetchAPI<Availability>("/availability", {
    method: "POST",
    body: JSON.stringify(availability),
  })
}

// Billing and Budget API endpoints
// Budgets API
export async function getBudgets(teamId?: string): Promise<Budget[]> {
  const queryParams = new URLSearchParams()
  if (teamId) queryParams.append("teamId", teamId)

  const queryString = queryParams.toString()
  const endpoint = `/budgets${queryString ? `?${queryString}` : ""}`

  return fetchAPI<Budget[]>(endpoint)
}

export async function getBudget(id: string): Promise<Budget> {
  return fetchAPI<Budget>(`/budgets/${id}`)
}

export async function createBudget(budget: Omit<Budget, "id" | "createdAt" | "status">): Promise<Budget> {
  return fetchAPI<Budget>("/budgets", {
    method: "POST",
    body: JSON.stringify(budget),
  })
}

export async function updateBudget(id: string, budget: Partial<Budget>): Promise<Budget> {
  return fetchAPI<Budget>(`/budgets/${id}`, {
    method: "PUT",
    body: JSON.stringify(budget),
  })
}

export async function deleteBudget(id: string): Promise<void> {
  return fetchAPI<void>(`/budgets/${id}`, {
    method: "DELETE",
  })
}

// Invoices API
export async function getInvoices(teamId?: string): Promise<Invoice[]> {
  const queryParams = new URLSearchParams()
  if (teamId) queryParams.append("teamId", teamId)

  const queryString = queryParams.toString()
  const endpoint = `/invoices${queryString ? `?${queryString}` : ""}`

  return fetchAPI<Invoice[]>(endpoint)
}

export async function getInvoice(id: string): Promise<Invoice> {
  return fetchAPI<Invoice>(`/invoices/${id}`)
}

export async function createInvoice(invoice: Omit<Invoice, "id" | "createdAt">): Promise<Invoice> {
  return fetchAPI<Invoice>("/invoices", {
    method: "POST",
    body: JSON.stringify(invoice),
  })
}

export async function updateInvoice(id: string, invoice: Partial<Invoice>): Promise<Invoice> {
  return fetchAPI<Invoice>(`/invoices/${id}`, {
    method: "PUT",
    body: JSON.stringify(invoice),
  })
}

export async function deleteInvoice(id: string): Promise<void> {
  return fetchAPI<void>(`/invoices/${id}`, {
    method: "DELETE",
  })
}

export async function getBillingMetrics(teamId: string): Promise<BillingMetrics> {
  return fetchAPI<BillingMetrics>(`/billing/metrics/${teamId}`)
}
