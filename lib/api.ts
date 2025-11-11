import { formatISO, differenceInHours, parseISO } from "date-fns"
import type { TimeEntry, Project, Team, TeamMember, Availability, Budget, Invoice, BillingMetrics } from "@/types"

// 1. URL base de la API de .NET
const API_BASE_URL = "http://localhost:50308/api"

// --- Tipos de la API (Backend, PascalCase) ---
// Estos DTOs coinciden con los esquemas de Swagger y los que creamos

interface ApiProject {
  id: number
  name: string
  client: string | null
  description: string | null
  isActive: boolean
  createdAt: string // C# DateTime se serializa como string
  updatedAt: string // Asumido
}

interface ApiTimeEntry {
  id: number
  projectId: number
  userId: number
  workDate: string // (string ISO 8601)
  hours: number
  notes: string | null
  createdAt: string
}

// --- NUEVOS DTOs AÑADIDOS ---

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
  role: string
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
  status: string
  startDate: string
  endDate: string
  createdAt: string
}

// DTOs para POST/PUT (Create/Update)
// Estos coinciden con los DTOs C# que creamos

type ApiCreateTeamDto = {
  name: string
  description: string | null
}

type ApiUpdateTeamDto = {
  name: string
  description: string | null
}

type ApiAddTeamMemberDto = {
  userId: number
  role: string
}

type ApiUpdateTeamMemberDto = {
  role: string
}

type ApiCreateAvailabilityDto = {
  userId: number
  date: string // ISO string
  hoursAvailable: number
}

type ApiUpdateAvailabilityDto = {
  hoursAvailable: number
}

type ApiCreateBudgetDto = {
  name: string
  teamId: number | null
  projectId: number | null
  amount: number
  startDate: string // ISO string
  endDate: string // ISO string
}

type ApiUpdateBudgetDto = {
  name: string
  teamId: number | null
  projectId: number | null
  amount: number
  status: string
  startDate: string // ISO string
  endDate: string // ISO string
}


// --- Funciones de Mapeo (Backend <-> Frontend) ---

/**
 * Mapea /api/Projects (PascalCase) al tipo 'Project' (frontend)
 */
function mapApiProjectToFrontend(apiProject: ApiProject): Project {
  return {
    id: apiProject.id.toString(),
    name: apiProject.name || "Sin Nombre",
    color: apiProject.description || "#CCCCCC",
    billable: apiProject.isActive,
    createdAt: parseISO(apiProject.createdAt),
    updatedAt: parseISO(apiProject.createdAt), 
  }
}

/**
 * Mapea 'Project' (frontend) al DTO para POST/PUT /api/Projects
 */
function mapFrontendProjectToApi(project: Partial<Project>): Partial<ApiProject> {
  return {
    id: project.id ? parseInt(project.id) : 0,
    name: project.name || "",
    client: "Default Client", // Asumido
    description: project.color || "#CCCCCC",
    isActive: project.billable || false,
    createdAt: (project.createdAt || new Date()).toISOString(),
  }
}

/**
 * Mapea /api/TimeEntries (PascalCase) al tipo 'TimeEntry' (frontend)
 */
function mapApiTimeEntryToFrontend(apiEntry: ApiTimeEntry): TimeEntry {
  const startDate = parseISO(apiEntry.workDate);
  const endDate = new Date(startDate.getTime() + (apiEntry.hours * 60 * 60 * 1000));

  return {
    id: apiEntry.id.toString(),
    description: apiEntry.notes || "",
    projectId: apiEntry.projectId.toString(),
    billable: false, 
    startTime: startDate,
    endTime: endDate, 
    createdAt: parseISO(apiEntry.createdAt),
  }
}

/**
 * Mapea 'TimeEntry' (frontend) al DTO para POST/PUT /api/TimeEntries
 */
function mapFrontendTimeEntryToApi(entry: Partial<TimeEntry>): Partial<ApiTimeEntry> {
  const { startTime, endTime, description, projectId } = entry;
  
  if (!startTime || !endTime) {
    throw new Error("Se requieren startTime y endTime para calcular las horas.");
  }
  
  const start = startTime as Date;
  const end = endTime as Date;
  // .NET espera 'decimal', JS 'number' está bien
  const hours = differenceInHours(end, start) || 0.1; 

  return {
    id: entry.id ? parseInt(entry.id) : 0,
    projectId: projectId ? parseInt(projectId) : 0,
    workDate: formatISO(start), // 'workDate' es 'startTime'
    hours: hours,
    notes: description || "",
  };
}


// --- NUEVAS FUNCIONES DE MAPEO ---

// Team
function mapApiTeamToFrontend(apiTeam: ApiTeam): Team {
  return {
    id: apiTeam.id.toString(),
    name: apiTeam.name,
    description: apiTeam.description || "",
    createdAt: parseISO(apiTeam.createdAt),
    createdBy: apiTeam.createdByUserId.toString(), // Asumimos que frontend 'Team' tiene createdBy: string
  }
}

// Asumimos que el frontend 'Team' (en create) tiene 'name' y 'description'
function mapFrontendTeamToApi(team: Partial<Team>): ApiCreateTeamDto | ApiUpdateTeamDto {
  return {
    name: team.name || "Sin Nombre",
    description: team.description || null,
  }
}

// TeamMember
function mapApiTeamMemberToFrontend(apiMember: ApiTeamMember): TeamMember {
  return {
    id: apiMember.id.toString(),
    teamId: apiMember.teamId.toString(),
    userId: apiMember.userId.toString(),
    role: apiMember.role,
    joinedAt: parseISO(apiMember.joinedAt),
    name: apiMember.userName || "Sin Nombre", // Asumimos que frontend 'TeamMember' tiene name y email
    email: apiMember.email || "Sin Email",
  }
}

// Availability
function mapApiAvailabilityToFrontend(apiAvail: ApiAvailability): Availability {
  return {
    id: apiAvail.id.toString(),
    teamMemberId: apiAvail.userId.toString(), // Mapeamos userId a teamMemberId
    date: parseISO(apiAvail.date),
    hours: apiAvail.hoursAvailable,
    createdAt: parseISO(apiAvail.createdAt),
  }
}

// Budget
function mapApiBudgetToFrontend(apiBudget: ApiBudget): Budget {
  return {
    id: apiBudget.id.toString(),
    name: apiBudget.name,
    teamId: apiBudget.teamId?.toString() || undefined,
    projectId: apiBudget.projectId?.toString() || undefined,
    amount: apiBudget.amount,
    status: apiBudget.status, // Asumimos que los status coinciden
    startDate: parseISO(apiBudget.startDate),
    endDate: parseISO(apiBudget.endDate),
    createdAt: parseISO(apiBudget.createdAt),
  }
}


// --- Función Helper de API (adaptada para JWT) ---

/**
 * Helper genérico para peticiones fetch, adaptado para JWT.
 */
async function fetchAPI<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`
  const token = localStorage.getItem("jwtToken") 

  const defaultHeaders: HeadersInit = {
    "Content-Type": "application/json",
  }

  if (token && !endpoint.startsWith("/Auth")) {
    defaultHeaders["Authorization"] = `Bearer ${token}`
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  })

  if (response.status === 401) {
    localStorage.removeItem("jwtToken")
    window.location.href = "/login"
    throw new Error("Sesión expirada. Por favor, inicie sesión de nuevo.")
  }

  if (!response.ok) {
    let errorMessage = `API request failed with status ${response.status}`;
    try {
      const errorBody = await response.json();
      errorMessage = errorBody.title || errorBody.detail || errorMessage;
    } catch (e) {
      errorMessage = await response.text();
    }
    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json() as Promise<T>
}

// --- API de Autenticación (Coincide con Swagger) ---

export type LoginDto = {
  username: string;
  password: string;
};

export type CreateUserDto = {
  userName: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
};

export type AuthResponseDto = {
  token: string;
  expiresAt: string;
  id: number;
  userName: string;
  email: string;
};

export async function login(credentials: LoginDto): Promise<AuthResponseDto> {
  return fetchAPI<AuthResponseDto>("/Auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

export async function register(userInfo: CreateUserDto): Promise<AuthResponseDto> {
  return fetchAPI<AuthResponseDto>("/Auth/register", {
    method: "POST",
    body: JSON.stringify(userInfo),
  });
}


// --- Time entries API (Coincide con Swagger) ---

export async function getTimeEntries(params?: {
  person?: string
  project?: string
  desde?: string // from date
  hasta?: string // to date
}): Promise<TimeEntry[]> {
  
  let endpoint = "/TimeEntries"; 

  if (params?.project) {
    endpoint = `/TimeEntries/Project/${params.project}`;
  } 
  // TODO: Implementar filtros 'person', 'desde', 'hasta' en backend si es necesario
  
  const apiEntries = await fetchAPI<ApiTimeEntry[]>(endpoint);
  return apiEntries.map(mapApiTimeEntryToFrontend);
}

export async function createTimeEntry(entry: Omit<TimeEntry, "id" | "createdAt" | "updatedAt" | "billable" | "endTime"> & { endTime: Date }): Promise<TimeEntry> {
  const apiEntry = mapFrontendTimeEntryToApi(entry);
  
  const createdApiEntry = await fetchAPI<ApiTimeEntry>("/TimeEntries", { 
    method: "POST",
    body: JSON.stringify(apiEntry),
  });
  
  return mapApiTimeEntryToFrontend(createdApiEntry);
}

export async function updateTimeEntry(id: string, entry: Partial<TimeEntry>): Promise<TimeEntry> {
  const apiEntry = mapFrontendTimeEntryToApi(entry);
  
  // El PUT de TimeEntries devuelve 200 OK (según Swagger) pero sin contenido
  await fetchAPI<void>(`/TimeEntries/${id}`, { 
    method: "PUT",
    body: JSON.stringify({ ...apiEntry, id: parseInt(id) }),
  });

  // Retornamos el objeto actualizado del frontend
  const updatedEntry = { 
    ...(await getTimeEntries()), // Volvemos a pedir todo, o...
    ...entry, // ...confiamos en el objeto parcial (más rápido)
    id, 
    updatedAt: new Date()
  } as TimeEntry;
  
  return updatedEntry;
}

export async function deleteTimeEntry(id: string): Promise<void> {
  return fetchAPI<void>(`/TimeEntries/${id}`, { 
    method: "DELETE",
  });
}

// --- Projects API (Coincide con Swagger) ---

export async function getProjects(): Promise<Project[]> {
  const apiProjects = await fetchAPI<ApiProject[]>("/Projects"); 
  return apiProjects.map(mapApiProjectToFrontend);
}

export async function createProject(project: Omit<Project, "id" | "createdAt" | "updatedAt">): Promise<Project> {
  const apiProject = mapFrontendProjectToApi(project);
  
  const createdApiProject = await fetchAPI<ApiProject>("/Projects", {
      method: "POST",
      body: JSON.stringify(apiProject)
  });
  
  return mapApiProjectToFrontend(createdApiProject);
}

export async function updateProject(id: string, project: Partial<Project>): Promise<Project> {
    const apiProject = mapFrontendProjectToApi(project);
    
    // El PUT de Projects devuelve 204 No Content
    await fetchAPI<void>(`/Projects/${id}`, {
        method: "PUT",
        body: JSON.stringify({ ...apiProject, id: parseInt(id) }) 
    });
    
    // Como PUT no devuelve contenido, retornamos el objeto actualizado
    return { ...project, id } as Project;
}

export async function deleteProject(id: string): Promise<void> {
    return fetchAPI<void>(`/Projects/${id}`, {
        method: "DELETE",
    });
}


// --- (INICIO) Endpoints NUEVOS (actualizados) ---
// Estas funciones ahora llaman a los controladores .NET que creamos

// Teams API
export async function getTeams(): Promise<Team[]> {
  const apiTeams = await fetchAPI<ApiTeam[]>("/Teams"); // Ruta actualizada
  return apiTeams.map(mapApiTeamToFrontend);
}

export async function getTeam(id: string): Promise<Team> {
  const apiTeam = await fetchAPI<ApiTeam>(`/Teams/${id}`); // Ruta actualizada
  return mapApiTeamToFrontend(apiTeam);
}

// Asumimos que frontend 'Team' tiene 'name' y 'description'
export async function createTeam(team: Omit<Team, "id" | "createdAt" | "createdBy">): Promise<Team> {
  const apiDto = mapFrontendTeamToApi(team) as ApiCreateTeamDto;
  
  const createdApiTeam = await fetchAPI<ApiTeam>("/Teams", { // Ruta actualizada
    method: "POST",
    body: JSON.stringify(apiDto),
  });
  return mapApiTeamToFrontend(createdApiTeam);
}

export async function updateTeam(id: string, team: Partial<Team>): Promise<Team> {
  const apiDto = mapFrontendTeamToApi(team) as ApiUpdateTeamDto;
  
  // El PUT de Teams devuelve 204 No Content
  await fetchAPI<void>(`/Teams/${id}`, { // Ruta actualizada
    method: "PUT",
    body: JSON.stringify(apiDto),
  });
  // Retornamos el objeto actualizado
  return { ...team, id } as Team;
}

export async function deleteTeam(id: string): Promise<void> {
  return fetchAPI<void>(`/Teams/${id}`, { // Ruta actualizada
    method: "DELETE",
  });
}

// Team Members API
// Asumimos que frontend 'TeamMember' tiene 'userId' (como string) y 'role'
type AddMemberArgs = {
  userId: string;
  role: string;
}

export async function addTeamMember(teamId: string, member: AddMemberArgs): Promise<TeamMember> {
  // Mapeamos al DTO que espera el backend
  const apiDto: ApiAddTeamMemberDto = {
    userId: parseInt(member.userId),
    role: member.role
  };
  
  const newApiMember = await fetchAPI<ApiTeamMember>(`/Teams/${teamId}/members`, { // Ruta actualizada
    method: "POST",
    body: JSON.stringify(apiDto),
  });
  return mapApiTeamMemberToFrontend(newApiMember);
}

export async function removeTeamMember(teamId: string, memberId: string): Promise<void> {
  return fetchAPI<void>(`/Teams/${teamId}/members/${memberId}`, { // Ruta actualizada
    method: "DELETE",
  });
}

// Asumimos que el frontend 'TeamMember' tiene 'role'
export async function updateTeamMember(
  teamId: string,
  memberId: string,
  member: Partial<TeamMember>,
): Promise<TeamMember> {
  // Mapeamos al DTO que espera el backend
  const apiDto: ApiUpdateTeamMemberDto = {
    role: member.role || "Member" // Debe enviar un rol
  };

  const updatedApiMember = await fetchAPI<ApiTeamMember>(`/Teams/${teamId}/members/${memberId}`, { // Ruta actualizada
    method: "PUT",
    body: JSON.stringify(apiDto),
  });
  return mapApiTeamMemberToFrontend(updatedApiMember);
}

// Availability API
export async function getAvailability(params?: {
  teamMemberId?: string
  startDate?: string
  endDate?: string
}): Promise<Availability[]> {
  const queryParams = new URLSearchParams()

  // Los nombres de los params coinciden con el DTO C#
  if (params?.teamMemberId) queryParams.append("teamMemberId", params.teamMemberId)
  if (params?.startDate) queryParams.append("startDate", params.startDate)
  if (params?.endDate) queryParams.append("endDate", params.endDate)

  const queryString = queryParams.toString()
  const endpoint = `/Availability${queryString ? `?${queryString}` : ""}` // Ruta actualizada

  const apiAvailabilities = await fetchAPI<ApiAvailability[]>(endpoint);
  return apiAvailabilities.map(mapApiAvailabilityToFrontend);
}

// Asumimos que frontend 'Availability' tiene 'hours'
export async function updateAvailability(id: string, availability: Partial<Availability>): Promise<Availability> {
  // Mapeamos al DTO que espera el backend
  const apiDto: ApiUpdateAvailabilityDto = {
    hoursAvailable: availability.hours || 0
  };
  
  const updatedApiAvail = await fetchAPI<ApiAvailability>(`/Availability/${id}`, { // Ruta actualizada
    method: "PUT",
    body: JSON.stringify(apiDto),
  });
  return mapApiAvailabilityToFrontend(updatedApiAvail);
}

// Asumimos que frontend 'Availability' tiene 'teamMemberId' (string), 'date' (Date), 'hours' (number)
export async function createAvailability(availability: Omit<Availability, "id" | "createdAt">): Promise<Availability> {
  // Mapeamos al DTO que espera el backend
  const apiDto: ApiCreateAvailabilityDto = {
    userId: parseInt(availability.teamMemberId),
    date: formatISO(availability.date, { representation: 'date' }), // Enviar solo 'YYYY-MM-DD'
    hoursAvailable: availability.hours
  };
  
  const createdApiAvail = await fetchAPI<ApiAvailability>("/Availability", { // Ruta actualizada
    method: "POST",
    body: JSON.stringify(apiDto),
  });
  return mapApiAvailabilityToFrontend(createdApiAvail);
}


// Budgets API
export async function getBudgets(teamId?: string): Promise<Budget[]> {
  const queryParams = new URLSearchParams()
  if (teamId) queryParams.append("teamId", teamId) // El param 'teamId' coincide

  const queryString = queryParams.toString()
  const endpoint = `/Budgets${queryString ? `?${queryString}` : ""}` // Ruta actualizada

  const apiBudgets = await fetchAPI<ApiBudget[]>(endpoint);
  return apiBudgets.map(mapApiBudgetToFrontend);
}

export async function getBudget(id: string): Promise<Budget> {
  const apiBudget = await fetchAPI<ApiBudget>(`/Budgets/${id}`); // Ruta actualizada
  return mapApiBudgetToFrontend(apiBudget);
}

export async function createBudget(budget: Omit<Budget, "id" | "createdAt" | "status">): Promise<Budget> {
  // Mapeamos al DTO que espera el backend
  const apiDto: ApiCreateBudgetDto = {
    name: budget.name,
    teamId: budget.teamId ? parseInt(budget.teamId) : null,
    projectId: budget.projectId ? parseInt(budget.projectId) : null,
    amount: budget.amount,
    startDate: formatISO(budget.startDate),
    endDate: formatISO(budget.endDate)
  };
  
  const createdApiBudget = await fetchAPI<ApiBudget>("/Budgets", { // Ruta actualizada
    method: "POST",
    body: JSON.stringify(apiDto),
  });
  return mapApiBudgetToFrontend(createdApiBudget);
}

export async function updateBudget(id: string, budget: Partial<Budget>): Promise<Budget> {
  // Mapeamos al DTO que espera el backend
  const apiDto: ApiUpdateBudgetDto = {
    name: budget.name || "",
    teamId: budget.teamId ? parseInt(budget.teamId) : null,
    projectId: budget.projectId ? parseInt(budget.projectId) : null,
    amount: budget.amount || 0,
    status: budget.status || "Active",
    startDate: formatISO(budget.startDate || new Date()),
    endDate: formatISO(budget.endDate || new Date())
  };
  
  const updatedApiBudget = await fetchAPI<ApiBudget>(`/Budgets/${id}`, { // Ruta actualizada
    method: "PUT",
    body: JSON.stringify(apiDto),
  });
  return mapApiBudgetToFrontend(updatedApiBudget);
}

export async function deleteBudget(id: string): Promise<void> {
  return fetchAPI<void>(`/Budgets/${id}`, { // Ruta actualizada
    method: "DELETE",
  });
}