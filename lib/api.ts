import { formatISO, differenceInHours, parseISO } from "date-fns"
import axios, { AxiosInstance, AxiosResponse, AxiosError } from "axios"
import type { TimeEntry, Project, Team, TeamMember, Availability, Budget, Invoice, BillingMetrics } from "@/types"
import { useAuth } from "./auth"

// ===== CONFIGURACIÓN CENTRALIZADA =====
const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:50308/api",
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
} as const

const HTTP_STATUS = {
  UNAUTHORIZED: 401,
  NOT_FOUND: 404,
  BAD_REQUEST: 400,
  SERVER_ERROR: 500,
} as const

const ERROR_MESSAGES = {
  NETWORK_ERROR: "Error de conexión. Verifique su conexión a internet.",
  SERVER_ERROR: "Error del servidor. Intente nuevamente más tarde.",
  UNAUTHORIZED: "Sesión expirada. Por favor, inicie sesión de nuevo.",
  NOT_FOUND: "Recurso no encontrado.",
  DEFAULT: "Ha ocurrido un error inesperado.",
} as const

// ===== CLIENTE AXIOS CONFIGURADO =====
const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: API_CONFIG.BASE_URL,
    timeout: API_CONFIG.TIMEOUT,
    headers: {
      "Content-Type": "application/json",
    },
  })

  // Interceptor para agregar token automáticamente
  client.interceptors.request.use(
    (config) => {
      const authState = useAuth.getState()
      const token = authState.user?.token
      
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      
      return config
    },
    (error) => {
      return Promise.reject(error)
    }
  )

  // Interceptor para manejar respuestas y errores
  client.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      if (error.code === "ECONNABORTED" || !error.response) {
        throw new Error(ERROR_MESSAGES.NETWORK_ERROR)
      }

      const { status } = error.response

      if (status === HTTP_STATUS.UNAUTHORIZED) {
        localStorage.removeItem("jwtToken")
        window.location.href = "/login"
        throw new Error(ERROR_MESSAGES.UNAUTHORIZED)
      }

      const errorMessage = 
        error.response?.data?.toString() || 
        ERROR_MESSAGES.DEFAULT

      throw new Error(errorMessage)
    }
  )

  return client
}

const apiClient = createApiClient()

// ===== TIPOS DE LA API =====
interface ApiProject {
  id: number
  name: string
  client: string
  description: string | null
  isActive: boolean
  color: string | null
  createdAt: string
  updatedAt: string | null
}

interface ApiTimeEntry {
  id: number
  projectId: number
  userId: number
  workDate: string
  hours: number
  notes: string | null
  createdAt: string
}

interface ApiTeam {
  id: number
  name: string
  description: string | null
  createdAt: string
  createdByUserId: number
}

interface ApiTeamMember {
  id: number
  teamId: number
  userId: number
  role: string | null
  joinedAt: string
  userName: string | null
  email: string | null
}

interface ApiAvailability {
  id: number
  userId: number
  date: string
  hoursAvailable: number
  createdAt: string
}

interface ApiBudget {
  id: number
  teamId: number | null
  projectId: number | null
  name: string
  amount: number
  status: string | null
  startDate: string
  endDate: string
  createdAt: string
}

interface ApiUser {
  id: number
  userName: string
  email: string
  firstName: string | null
  lastName: string | null
  isActive: boolean
  createdAt: string
}

export type { ApiUser }

// ===== DTOs =====
type ApiProjectCreateDto = {
  name: string
  client: string
  description?: string | null
  color?: string | null
}

type ApiCreateTeamDto = {
  name: string
  description?: string | null
}

type ApiUpdateTeamDto = {
  name: string
  description?: string | null
}

type ApiAddTeamMemberDto = {
  userId: number
  role?: string | null
}

type ApiUpdateTeamMemberDto = {
  role: string
}

type ApiCreateAvailabilityDto = {
  userId: number
  date: string
  hoursAvailable: number
}

type ApiUpdateAvailabilityDto = {
  hoursAvailable: number
}

type ApiCreateBudgetDto = {
  name: string
  teamId?: number | null
  projectId?: number | null
  amount: number
  startDate: string
  endDate: string
}

type ApiUpdateBudgetDto = {
  name: string
  amount: number
  startDate: string
  endDate: string
  status?: string | null
}

// ===== HELPERS DE MAPEO =====
const mapApiProjectToFrontend = (apiProject: ApiProject): Project => ({
  id: apiProject.id.toString(),
  name: apiProject.name,
  color: apiProject.color || "#CCCCCC",
  billable: apiProject.isActive,
  createdAt: parseISO(apiProject.createdAt),
  updatedAt: apiProject.updatedAt ? parseISO(apiProject.updatedAt) : new Date(),
})

const mapFrontendProjectToApiCreate = (project: Omit<Project, "id" | "createdAt" | "updatedAt">): ApiProjectCreateDto => ({
  name: project.name,
  client: "Default Client",
  description: project.color,
  color: project.color,
})

const mapApiTimeEntryToFrontend = (apiEntry: ApiTimeEntry): TimeEntry => {
  const startDate = parseISO(apiEntry.workDate)
  const endDate = new Date(startDate.getTime() + (apiEntry.hours * 60 * 60 * 1000))

  return {
    id: apiEntry.id.toString(),
    description: apiEntry.notes || "",
    projectId: apiEntry.projectId.toString(),
    billable: true,
    startTime: startDate,
    endTime: endDate,
    createdAt: parseISO(apiEntry.createdAt),
  }
}

const mapFrontendTimeEntryToApi = (entry: Partial<TimeEntry>): Partial<ApiTimeEntry> => {
  const { startTime, endTime, description, projectId } = entry
  
  if (!startTime || !endTime) {
    throw new Error("Se requieren startTime y endTime para calcular las horas.")
  }
  
  const start = startTime as Date
  const end = endTime as Date
  const hours = differenceInHours(end, start) || 0.1

  return {
    id: entry.id ? parseInt(entry.id) : 0,
    projectId: projectId ? parseInt(projectId) : 0,
    userId: 1, // TODO: Obtener del usuario autenticado
    workDate: formatISO(start),
    hours: hours,
    notes: description || "",
  }
}

const mapApiTeamToFrontend = (apiTeam: ApiTeam): Team => ({
  id: apiTeam.id.toString(),
  name: apiTeam.name,
  description: apiTeam.description || "",
  createdAt: parseISO(apiTeam.createdAt),
  createdBy: apiTeam.createdByUserId.toString(),
})

const mapFrontendTeamToCreate = (team: Omit<Team, "id" | "createdAt" | "createdBy">): ApiCreateTeamDto => ({
  name: team.name,
  description: team.description || null,
})

const mapFrontendTeamToUpdate = (team: Partial<Team>): ApiUpdateTeamDto => ({
  name: team.name || "",
  description: team.description || null,
})

const mapApiTeamMemberToFrontend = (apiMember: ApiTeamMember): TeamMember => ({
  id: apiMember.id.toString(),
  teamId: apiMember.teamId.toString(),
  userId: apiMember.userId.toString(),
  role: apiMember.role || "",
  joinedAt: parseISO(apiMember.joinedAt),
  name: apiMember.userName || "Sin Nombre",
  email: apiMember.email || "Sin Email",
})

const mapApiAvailabilityToFrontend = (apiAvail: ApiAvailability): Availability => ({
  id: apiAvail.id.toString(),
  teamMemberId: apiAvail.userId.toString(),
  date: parseISO(apiAvail.date),
  hours: apiAvail.hoursAvailable,
  createdAt: parseISO(apiAvail.createdAt),
})

const mapApiBudgetToFrontend = (apiBudget: ApiBudget): Budget => ({
  id: apiBudget.id.toString(),
  name: apiBudget.name,
  teamId: apiBudget.teamId?.toString() || undefined,
  projectId: apiBudget.projectId?.toString() || undefined,
  amount: apiBudget.amount,
  status: apiBudget.status || "Active",
  startDate: parseISO(apiBudget.startDate),
  endDate: parseISO(apiBudget.endDate),
  createdAt: parseISO(apiBudget.createdAt),
})

// ===== CLIENTE API CON MANEJO DE ERRORES =====
const apiRequest = async <T>(
  method: 'get' | 'post' | 'put' | 'delete',
  endpoint: string,
  data?: any
): Promise<T> => {
  try {
    const response: AxiosResponse<T> = await apiClient.request({
      method,
      url: endpoint,
      data,
    })
    return response.data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message = error.response?.data?.message || 
                     error.message || 
                     ERROR_MESSAGES.DEFAULT
      throw new Error(message)
    }
    
    if (error instanceof Error) {
      throw error
    }
    
    throw new Error(ERROR_MESSAGES.DEFAULT)
  }
}

// ===== API DE AUTENTICACIÓN =====
export type LoginDto = {
  username: string
  password: string
}

export type CreateUserDto = {
  userName: string
  email: string
  password: string
  firstName?: string
  lastName?: string
}

export type AuthResponseDto = {
  id: number
  userName: string
  email: string
  firstName: string | null
  lastName: string | null
  isActive: boolean
  createdAt: string
  token: string
  expiresAt: string
}

export const login = (credentials: LoginDto): Promise<AuthResponseDto> =>
  apiRequest<AuthResponseDto>('post', '/Auth/login', credentials)

export const register = (userInfo: CreateUserDto): Promise<AuthResponseDto> =>
  apiRequest<AuthResponseDto>('post', '/Auth/register', userInfo)

export const logout = (): Promise<void> =>
  apiRequest<void>('post', '/api/Auth/logout')
// ===== API DE USUARIOS =====
export const getUsers = (): Promise<ApiUser[]> =>
  apiRequest<ApiUser[]>('get', '/Users')

export const getUser = (id: string): Promise<ApiUser> =>
  apiRequest<ApiUser>('get', `/Users/${id}`)

// ===== API DE ENTRADAS DE TIEMPO =====
export const getTimeEntries = async (params?: {
  person?: string
  project?: string
  desde?: string
  hasta?: string
}): Promise<TimeEntry[]> => {
  const endpoint = params?.project ? `/TimeEntries/Project/${params.project}` : '/TimeEntries'
  const apiEntries = await apiRequest<ApiTimeEntry[]>('get', endpoint)
  return apiEntries.map(mapApiTimeEntryToFrontend)
}

export const createTimeEntry = async (entry: Omit<TimeEntry, "id" | "createdAt">): Promise<TimeEntry> => {
  const apiEntry = mapFrontendTimeEntryToApi(entry)
  const createdApiEntry = await apiRequest<ApiTimeEntry>('post', '/TimeEntries', apiEntry)
  return mapApiTimeEntryToFrontend(createdApiEntry)
}

export const updateTimeEntry = async (id: string, entry: Partial<TimeEntry>): Promise<void> => {
  const apiEntry = mapFrontendTimeEntryToApi(entry)
  await apiRequest<void>('put', `/TimeEntries/${id}`, { ...apiEntry, id: parseInt(id) })
}

export const deleteTimeEntry = async (id: string): Promise<void> => {
  await apiRequest<void>('delete', `/TimeEntries/${id}`)
}

// ===== API DE PROYECTOS =====
export const getProjects = async (): Promise<Project[]> => {
  const apiProjects = await apiRequest<ApiProject[]>('get', '/Projects')
  return apiProjects.map(mapApiProjectToFrontend)
}

export const createProject = async (project: Omit<Project, "id" | "createdAt" | "updatedAt">): Promise<Project> => {
  const apiProject = mapFrontendProjectToApiCreate(project)
  const createdApiProject = await apiRequest<ApiProject>('post', '/Projects', apiProject)
  return mapApiProjectToFrontend(createdApiProject)
}

export const updateProject = async (id: string, project: Partial<Project>): Promise<void> => {
  const apiProject = mapFrontendProjectToApiCreate(project as Omit<Project, "id" | "createdAt" | "updatedAt">)
  await apiRequest<void>('put', `/Projects/${parseInt(id)}`, apiProject)
}

export const deleteProject = async (id: string): Promise<void> => {
  await apiRequest<void>('delete', `/Projects/${parseInt(id)}`)
}

// ===== API DE EQUIPOS =====
export const getTeams = async (): Promise<Team[]> => {
  const apiTeams = await apiRequest<ApiTeam[]>('get', '/Teams')
  return apiTeams.map(mapApiTeamToFrontend)
}

export const getTeam = async (id: string): Promise<Team> => {
  const apiTeam = await apiRequest<ApiTeam>('get', `/Teams/${id}`)
  return mapApiTeamToFrontend(apiTeam)
}

export const createTeam = async (team: Omit<Team, "id" | "createdAt" | "createdBy">): Promise<Team> => {
  const apiDto = mapFrontendTeamToCreate(team)
  const createdApiTeam = await apiRequest<ApiTeam>('post', '/Teams', apiDto)
  return mapApiTeamToFrontend(createdApiTeam)
}

export const updateTeam = async (id: string, team: Partial<Team>): Promise<void> => {
  const apiDto = mapFrontendTeamToUpdate(team)
  await apiRequest<void>('put', `/Teams/${id}`, apiDto)
}

export const deleteTeam = async (id: string): Promise<void> => {
  await apiRequest<void>('delete', `/Teams/${id}`)
}

// ===== API DE MIEMBROS DE EQUIPO =====
export const getTeamMembers = async (teamId: string): Promise<TeamMember[]> => {
  const apiMembers = await apiRequest<ApiTeamMember[]>('get', `/Teams/${teamId}/members`)
  return apiMembers.map(mapApiTeamMemberToFrontend)
}

type AddMemberArgs = {
  userId: string
  role: string
}

export const addTeamMember = async (teamId: string, member: AddMemberArgs): Promise<TeamMember> => {
  const apiDto: ApiAddTeamMemberDto = {
    userId: parseInt(member.userId),
    role: member.role
  }
  const newApiMember = await apiRequest<ApiTeamMember>('post', `/Teams/${teamId}/members`, apiDto)
  return mapApiTeamMemberToFrontend(newApiMember)
}

export const updateTeamMember = async (
  teamId: string,
  memberId: string,
  member: Partial<TeamMember>,
): Promise<TeamMember> => {
  const apiDto: ApiUpdateTeamMemberDto = {
    role: member.role || "Member"
  }
  const updatedApiMember = await apiRequest<ApiTeamMember>('put', `/Teams/${teamId}/members/${memberId}`, apiDto)
  return mapApiTeamMemberToFrontend(updatedApiMember)
}

export const removeTeamMember = async (teamId: string, memberId: string): Promise<void> => {
  await apiRequest<void>('delete', `/Teams/${teamId}/members/${memberId}`)
}

// ===== API DE DISPONIBILIDAD =====
export const getAvailability = async (params?: {
  TeamMemberId?: string
  StartDate?: string
  EndDate?: string
}): Promise<Availability[]> => {
  const queryParams = new URLSearchParams()
  if (params?.TeamMemberId) queryParams.append("TeamMemberId", params.TeamMemberId)
  if (params?.StartDate) queryParams.append("StartDate", params.StartDate)
  if (params?.EndDate) queryParams.append("EndDate", params.EndDate)

  const queryString = queryParams.toString()
  const endpoint = `/Availability${queryString ? `?${queryString}` : ""}`
  
  const apiAvailabilities = await apiRequest<ApiAvailability[]>('get', endpoint)
  return apiAvailabilities.map(mapApiAvailabilityToFrontend)
}

export const createAvailability = async (availability: Omit<Availability, "id" | "createdAt">): Promise<Availability> => {
  const apiDto: ApiCreateAvailabilityDto = {
    userId: parseInt(availability.teamMemberId),
    date: formatISO(availability.date, { representation: 'date' }),
    hoursAvailable: availability.hours
  }
  const createdApiAvail = await apiRequest<ApiAvailability>('post', '/Availability', apiDto)
  return mapApiAvailabilityToFrontend(createdApiAvail)
}

export const updateAvailability = async (id: string, availability: Partial<Availability>): Promise<Availability> => {
  const apiDto: ApiUpdateAvailabilityDto = {
    hoursAvailable: availability.hours || 0
  }
  const updatedApiAvail = await apiRequest<ApiAvailability>('put', `/Availability/${id}`, apiDto)
  return mapApiAvailabilityToFrontend(updatedApiAvail)
}

// ===== API DE PRESUPUESTOS =====
export const getBudgets = async (teamId?: string): Promise<Budget[]> => {
  const queryParams = new URLSearchParams()
  if (teamId) queryParams.append("teamId", teamId)

  const queryString = queryParams.toString()
  const endpoint = `/Budgets${queryString ? `?${queryString}` : ""}`
  
  const apiBudgets = await apiRequest<ApiBudget[]>('get', endpoint)
  return apiBudgets.map(mapApiBudgetToFrontend)
}

export const getBudget = async (id: string): Promise<Budget> => {
  const apiBudget = await apiRequest<ApiBudget>('get', `/Budgets/${id}`)
  return mapApiBudgetToFrontend(apiBudget)
}

export const createBudget = async (budget: Omit<Budget, "id" | "createdAt" | "status">): Promise<Budget> => {
  const apiDto: ApiCreateBudgetDto = {
    name: budget.name,
    teamId: budget.teamId ? parseInt(budget.teamId) : null,
    projectId: budget.projectId ? parseInt(budget.projectId) : null,
    amount: budget.amount,
    startDate: formatISO(budget.startDate),
    endDate: formatISO(budget.endDate)
  }
  const createdApiBudget = await apiRequest<ApiBudget>('post', '/Budgets', apiDto)
  return mapApiBudgetToFrontend(createdApiBudget)
}

export const updateBudget = async (id: string, budget: Partial<Budget>): Promise<Budget> => {
  const apiDto: ApiUpdateBudgetDto = {
    name: budget.name || "",
    amount: budget.amount || 0,
    startDate: formatISO(budget.startDate || new Date()),
    endDate: formatISO(budget.endDate || new Date()),
    status: budget.status || null
  }
  const updatedApiBudget = await apiRequest<ApiBudget>('put', `/Budgets/${id}`, apiDto)
  return mapApiBudgetToFrontend(updatedApiBudget)
}

export const deleteBudget = async (id: string): Promise<void> => {
  await apiRequest<void>('delete', `/Budgets/${id}`)
}

// ===== API DE INVOICES (Facturas) =====
export const getInvoices = async (): Promise<Invoice[]> => {
  // Mock data - reemplazar con endpoint real cuando esté disponible
  return []
}

export const deleteInvoice = async (id: string): Promise<void> => {
  // Mock implementation
  return Promise.resolve()
}

// ===== API DE MÉTRICAS DE FACTURACIÓN =====
export const getBillingMetrics = async (userId: string): Promise<BillingMetrics> => {
  // Mock data - reemplazar con endpoint real cuando esté disponible
  try {
    const budgets = await getBudgets()
    const totalRevenue = budgets.reduce((sum, b) => sum + b.amount, 0)
    
    return {
      totalRevenue,
      totalExpenses: Math.round(totalRevenue * 0.3),
      netProfit: Math.round(totalRevenue * 0.7),
      invoicesPending: 0,
      invoicesOverdue: 0,
      budgetsExceeded: budgets.filter(b => b.status === "Exceeded").length,
    }
  } catch (error) {
    return {
      totalRevenue: 0,
      totalExpenses: 0,
      netProfit: 0,
      invoicesPending: 0,
      invoicesOverdue: 0,
      budgetsExceeded: 0,
    }
  }
}