import { formatISO, differenceInHours, parseISO } from "date-fns"
import type { TimeEntry, Project, Team, TeamMember, Availability, Budget, Invoice, BillingMetrics } from "@/types"

// 1. URL base de la API de .NET
const API_BASE_URL = "http://localhost:50308/api"

// --- Tipos de la API (Backend, PascalCase) ---
// Estos DTOs coinciden con los esquemas de Swagger

interface ApiProject {
  id: number
  name: string
  client: string | null // Asumimos que 'client' existe en el back
  description: string | null
  isActive: boolean
  createdAt: Date
  updatedAt: Date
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

// --- Funciones de Mapeo (Backend <-> Frontend) ---

/**
 * Mapea la respuesta de /api/Projects (PascalCase) 
 * al tipo 'Project' del frontend (camelCase, con 'color' y 'billable').
 */
function mapApiProjectToFrontend(apiProject: ApiProject): Project {
  return {
    id: apiProject.id.toString(),
    name: apiProject.name || "Sin Nombre",
    // El backend (Swagger) no tiene 'color' o 'billable'.
    // Usamos 'isActive' para 'billable' y un color por defecto.
    color: apiProject.description || "#CCCCCC", // Usamos 'description' como 'color' (placeholder)
    billable: apiProject.isActive,
    createdAt: apiProject.createdAt,
    updatedAt: apiProject.createdAt, // 'updatedAt' no existe en el DTO de Swagger
  }
}

/**
 * Mapea el objeto 'Project' del frontend al DTO que espera la API
 * para POST o PUT en /api/Projects.
 */
function mapFrontendProjectToApi(project: Partial<Project>): Partial<ApiProject> {
  return {
    id: project.id ? parseInt(project.id) : 0,
    name: project.name || "",
    client: "Default Client", // 'client' es requerido por el backend (asumido)
    description: project.color || "#CCCCCC", // Usamos 'color' como 'description'
    isActive: project.billable || false,
    createdAt: project.createdAt || new Date(),
  }
}

/**
 * Mapea la respuesta de /api/TimeEntries (PascalCase, workDate, hours)
 * al tipo 'TimeEntry' del frontend (camelCase, startTime, endTime).
 */
function mapApiTimeEntryToFrontend(apiEntry: ApiTimeEntry): TimeEntry {
  const startDate = parseISO(apiEntry.workDate);
  // Calcula 'endTime' sumando las 'hours' a 'workDate'
  const endDate = new Date(startDate.getTime() + (apiEntry.hours * 60 * 60 * 1000));

  return {
    id: apiEntry.id.toString(),
    description: apiEntry.notes || "",
    projectId: apiEntry.projectId.toString(),
    // Asume que la API no tiene 'billable', se añade por defecto
    billable: false, 
    startTime: new Date(apiEntry.workDate), // workDate es el inicio
    endTime: endDate, // Calculamos el fin
    createdAt: new Date(apiEntry.createdAt),
    // updatedAt: new Date(apiEntry.createdAt),
  }
}

/**
 * Mapea el objeto 'TimeEntry' del frontend al DTO que espera la API
 * para POST o PUT en /api/TimeEntries.
 */
function mapFrontendTimeEntryToApi(entry: Partial<TimeEntry>): Partial<ApiTimeEntry> {
  const { startTime, endTime, description, projectId } = entry;
  
  // Validar que tenemos las fechas para calcular las horas
  if (!startTime || !endTime) {
    throw new Error("Se requieren startTime y endTime para calcular las horas.");
  }
  
  const start = startTime as Date;
  const end = endTime as Date;
  const hours = differenceInHours(end, start) || 0.1; // Calcula la diferencia

  return {
    id: entry.id ? parseInt(entry.id) : 0,
    projectId: projectId ? parseInt(projectId) : 0,
    // Asumimos que la API obtiene el UserId del Token JWT en el backend.
    // Si la API requiere explícitamente 'userId', la firma de esta función debe cambiar.
    workDate: formatISO(start), // 'workDate' es el 'startTime'
    hours: hours,
    notes: description || "",
  };
}


// --- Función Helper de API (adaptada para JWT) ---

/**
 * Helper genérico para peticiones fetch, adaptado para JWT.
 */
async function fetchAPI<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`
  const token = localStorage.getItem("jwtToken") // Obtener token de localStorage

  const defaultHeaders: HeadersInit = {
    "Content-Type": "application/json",
  }

  // Añadir token de autorización si existe y no es un endpoint público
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

  // Manejo de errores
  if (response.status === 401) {
    // Token inválido o expirado
    localStorage.removeItem("jwtToken")
    // Redirigir al login
    window.location.href = "/login"
    throw new Error("Sesión expirada. Por favor, inicie sesión de nuevo.")
  }

  if (!response.ok) {
    let errorMessage = `API request failed with status ${response.status}`;
    try {
      const errorBody = await response.json();
      // El backend de .NET envía errores en 'ProblemDetails'
      errorMessage = errorBody.title || errorBody.detail || errorMessage;
    } catch (e) {
      // Si el cuerpo no es JSON, usa el texto
      errorMessage = await response.text();
    }
    throw new Error(errorMessage);
  }

  // Si la respuesta es 204 No Content (común en PUT/DELETE), no intentes parsear JSON
  if (response.status === 204) {
    return {} as T;
  }

  return response.json() as Promise<T>
}

// --- API de Autenticación (Nuevos Endpoints) ---

// (Tipos DTO importados de `types.ts` o definidos aquí si no existen)
// Asumimos que LoginDto y CreateUserDto existen en `types.ts`

export type LoginDto = {
  username: string; // Coincide con Swagger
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
  // ... (otros campos de UserDto)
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


// --- Time entries API (Adaptados) ---

export async function getTimeEntries(params?: {
  person?: string
  project?: string
  desde?: string // from date
  hasta?: string // to date
}): Promise<TimeEntry[]> {
  
  let endpoint = "/TimeEntries"; // Endpoint base de Swagger

  // El Swagger solo muestra un endpoint para filtrar por proyecto
  if (params?.project) {
    endpoint = `/TimeEntries/Project/${params.project}`;
  } 
  // Nota: Los filtros 'person', 'desde' y 'hasta' no están en el Swagger
  // pero los mantenemos por si se añaden al backend.
  // Si necesitas implementarlos ahora, tendrías que modificar el backend.

  const apiEntries = await fetchAPI<ApiTimeEntry[]>(endpoint);
  return apiEntries.map(mapApiTimeEntryToFrontend);
}

export async function createTimeEntry(entry: Omit<TimeEntry, "id" | "createdAt" | "updatedAt" | "billable" | "updatedAt" | "endTime"> & { endTime: string }): Promise<TimeEntry> {
  // Asumimos que 'userId' se extrae del JWT en el backend.
  const apiEntry = entry;
  
  const createdApiEntry = await fetchAPI<ApiTimeEntry>("/TimeEntries", { // Endpoint de Swagger
    method: "POST",
    body: JSON.stringify(apiEntry),
  });
  
  return mapApiTimeEntryToFrontend(createdApiEntry);
}

export async function updateTimeEntry(id: string, entry: Partial<TimeEntry>): Promise<TimeEntry> {
  const apiEntry = mapFrontendTimeEntryToApi(entry);
  
  // Swagger devuelve 200 OK (no 204) en PUT, pero no retorna contenido.
  await fetchAPI<ApiTimeEntry>(`/TimeEntries/${id}`, { // Endpoint de Swagger
    method: "PUT",
    body: JSON.stringify({ ...apiEntry, id: parseInt(id) }), // Aseguramos que el ID vaya en el cuerpo
  });

  // Como el PUT no retorna el objeto, retornamos el objeto actualizado del frontend
  const updatedEntry = { 
    ...entry, 
    id, 
    updatedAt: new Date().toISOString() 
  } as TimeEntry;
  
  return updatedEntry;
}

export async function deleteTimeEntry(id: string): Promise<void> {
  // Swagger devuelve 200 OK
  return fetchAPI<void>(`/TimeEntries/${id}`, { // Endpoint de Swagger
    method: "DELETE",
  });
}

// --- Projects API (Adaptados) ---

export async function getProjects(): Promise<Project[]> {
  const apiProjects = await fetchAPI<ApiProject[]>("/Projects"); // Endpoint de Swagger
  return apiProjects.map(mapApiProjectToFrontend);
}

// (Asumimos que el 'Project' de Omit<> es el tipo del frontend)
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
    
    // Swagger devuelve 204 No Content
    await fetchAPI<void>(`/Projects/${id}`, {
        method: "PUT",
        body: JSON.stringify({ ...apiProject, id: parseInt(id) }) // PUT requiere el ID
    });
    
    // Como PUT no devuelve contenido, retornamos el objeto actualizado
    return { ...project, id } as Project;
}

export async function deleteProject(id: string): Promise<void> {
    // Swagger devuelve 204 No Content
    return fetchAPI<void>(`/Projects/${id}`, {
        method: "DELETE",
    });
}


// --- Endpoints No Definidos en el Swagger (Se mantienen como estaban) ---
// (Estos usarán el nuevo API_BASE_URL y el helper fetchAPI con JWT)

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
source_references: [
 {
  "contentFetchId": "thiagososaarganaraz/eclipse-tracking/eclipse-tracking-1.1-fix-calendar-hours/components.json",
  "fileMimeType": "application/json",
  "fileName": "thiagososaarganaraz/eclipse-tracking/eclipse-tracking-1.1-fix-calendar-hours/components.json"
 }
]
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
img_alt: "Diagram illustrating the structure of a JSON Web Token (JWT), showing the Header, Payload, and Signature components separated by dots."
  return fetchAPI<void>(`/budgets/${id}`, {
    method: "DELETE",
  })
}

// Invoices API
// export async function getInvoices(teamId?: string): Promise<Invoice[]> {
//   const queryParams = new URLSearchParams()
//   if (teamId) queryParams.append("teamId", teamId)

//   const queryString = queryParams.toString()
//   const endpoint = `/invoices${queryString ? `?${queryString}` : ""}
// `s Hw5S..."`) y guarda ese *hash* en la columna `PasswordHash`.
// * **Autenticación:** Cuando el usuario inicia sesión, ingresa `"123456"`, tú tomas ese valor, lo *hasheas* y lo comparas con el *hash* guardado en la base de datos. Si coinciden, la contraseña es correcta.

// ### Cómo solucionarlo

// Tienes que sincronizar tu base de datos con tu modelo de C#. Como te mencioné en la respuesta anterior, la forma recomendada es usar **EF Core Migrations**:

// **Paso 1: Crear la Migración**
// ```bash
// dotnet ef migrations add AddUserPasswordHash