"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { LoginModal } from "@/components/login-modal"
import { AIIndicator } from "@/components/ai-indicator"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth"
import { getProjects, createProject, updateProject, deleteProject } from "@/lib/api"
import type { Project } from "@/types"
import { format } from "date-fns"
import { Plus, Edit2, Trash2, ToggleLeftIcon, Check, DollarSign } from "lucide-react"

export default function ProjectsPage() {
  const { isAuthenticated, user } = useAuth()
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [showProjectModal, setShowProjectModal] = useState(false)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [filterBillable, setFilterBillable] = useState<"all" | "billable" | "non-billable">("all")
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive">("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  // Modal form state
  const [formData, setFormData] = useState({
    name: "",
    color: "#3B82F6",
    billable: true,
    description: "",
    client: "",
    budget: 0,
  })

  const fetchProjects = async () => {
    if (!isAuthenticated || !user?.id) return

    setIsLoading(true)
    try {
      const projectsData = await getProjects()
      setProjects(projectsData)
    } catch (error) {
      console.error("Error fetching projects:", error)
      setMessage({ type: "error", text: "Error al cargar los proyectos" })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      fetchProjects()
    }
  }, [isAuthenticated, user?.id])

  const openModal = (project?: Project) => {
    if (project) {
      setSelectedProject(project)
      setFormData({
        name: project.name,
        color: project.color,
        billable: project.billable,
        description: "",
        client: "",
        budget: 0,
      })
    } else {
      setSelectedProject(null)
      setFormData({
        name: "",
        color: "#3B82F6",
        billable: true,
        description: "",
        client: "",
        budget: 0,
      })
    }
    setShowProjectModal(true)
  }

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)

    if (!formData.name.trim()) {
      setMessage({ type: "error", text: "El nombre del proyecto es requerido" })
      return
    }

    setIsSaving(true)
    try {
      if (selectedProject) {
        // Update
        await updateProject(selectedProject.id, {
          ...formData,
          createdAt: selectedProject.createdAt,
          updatedAt: new Date(),
        })
        setProjects((prev) =>
          prev.map((p) =>
            p.id === selectedProject.id
              ? {
                  ...p,
                  name: formData.name,
                  color: formData.color,
                  billable: formData.billable,
                }
              : p
          )
        )
        setMessage({ type: "success", text: "Proyecto actualizado correctamente" })
      } else {
        // Create
        const newProject = await createProject({
          name: formData.name,
          color: formData.color,
          billable: formData.billable,
        })
        setProjects((prev) => [newProject, ...prev])
        setMessage({ type: "success", text: "Proyecto creado correctamente" })
      }
      setShowProjectModal(false)
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error al guardar el proyecto",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteProject = async (id: string) => {
    if (!confirm("¿Estás seguro de que deseas eliminar este proyecto?")) return

    try {
      await deleteProject(id)
      setProjects((prev) => prev.filter((p) => p.id !== id))
      setMessage({ type: "success", text: "Proyecto eliminado correctamente" })
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error al eliminar el proyecto",
      })
    }
  }

  const handleToggleStatus = async (project: Project) => {
    try {
      await updateProject(project.id, {
        ...project,
        billable: !project.billable,
      })
      setProjects((prev) =>
        prev.map((p) =>
          p.id === project.id ? { ...p, billable: !p.billable } : p
        )
      )
      setMessage({ type: "success", text: "Estado del proyecto actualizado" })
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error al actualizar el proyecto",
      })
    }
  }

  const filteredProjects = projects.filter((project) => {
    const matchesBillable =
      filterBillable === "all" ||
      (filterBillable === "billable" ? project.billable : !project.billable)
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesBillable && matchesSearch
  })

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Acceso requerido</h2>
            <p className="text-gray-600 mb-6">Por favor inicia sesión para ver tus proyectos.</p>
            <button
              onClick={() => setShowLoginModal(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Iniciar Sesión
            </button>
          </div>
        </div>
        <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="container mx-auto px-6 py-8">
        {/* Message Alert */}
        {message && (
          <div
            className={`p-4 rounded-lg mb-6 ${
              message.type === "success"
                ? "bg-green-50 border border-green-200 text-green-800"
                : "bg-red-50 border border-red-200 text-red-800"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Proyectos</h1>
            <p className="text-gray-600 mt-2">Gestiona todos tus proyectos</p>
          </div>
          <Button
            onClick={() => openModal()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Nuevo Proyecto
          </Button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
            <p className="text-sm font-medium text-blue-900 mb-2">Total de Proyectos</p>
            <p className="text-3xl font-bold text-blue-900">{projects.length}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-6 border border-green-200">
            <p className="text-sm font-medium text-green-900 mb-2">Proyectos Facturables</p>
            <p className="text-3xl font-bold text-green-900">
              {projects.filter((p) => p.billable).length}
            </p>
          </div>
          <div className="bg-purple-50 rounded-lg p-6 border border-purple-200">
            <p className="text-sm font-medium text-purple-900 mb-2">Proyectos Internos</p>
            <p className="text-3xl font-bold text-purple-900">
              {projects.filter((p) => !p.billable).length}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-gray-50 rounded-lg p-6 border border-gray-200 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tipo</label>
              <select
                value={filterBillable}
                onChange={(e) => setFilterBillable(e.target.value as any)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Todos los proyectos</option>
                <option value="billable">Solo facturables</option>
                <option value="non-billable">Solo internos</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Buscar</label>
              <Input
                type="text"
                placeholder="Buscar por nombre..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Projects Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <div className="text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay proyectos</h3>
            <p className="text-gray-600 mb-6">Comienza creando tu primer proyecto.</p>
            <button
              onClick={() => openModal()}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Crear Proyecto
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-5 h-5 rounded"
                      style={{ backgroundColor: project.color }}
                    ></div>
                    <h3 className="font-semibold text-gray-900">{project.name}</h3>
                  </div>
                  <Badge variant={project.billable ? "default" : "secondary"}>
                    {project.billable ? "Facturable" : "Interno"}
                  </Badge>
                </div>

                <div className="space-y-2 mb-6 text-sm text-gray-600">
                  <p>Creado: {format(new Date(project.createdAt), "dd/MM/yyyy")}</p>
                  <p>Actualizado: {format(new Date(project.updatedAt), "dd/MM/yyyy")}</p>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openModal(project)}
                    className="flex-1 flex items-center justify-center gap-2 text-blue-600 hover:text-blue-900"
                  >
                    <Edit2 className="w-4 h-4" />
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleStatus(project)}
                    className="flex items-center justify-center gap-2 text-green-600 hover:text-green-900"
                  >
                    <DollarSign className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteProject(project.id)}
                    className="flex items-center justify-center gap-2 text-red-600 hover:text-red-900"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Project Modal */}
      {showProjectModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {selectedProject ? "Editar Proyecto" : "Nuevo Proyecto"}
              </h2>
              <button
                onClick={() => setShowProjectModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="p-6 space-y-4">
              <div>
                <Label className="block text-sm font-medium text-gray-900 mb-2">
                  Nombre del Proyecto
                </Label>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Nombre del proyecto"
                />
              </div>

              <div>
                <Label className="block text-sm font-medium text-gray-900 mb-2">
                  Color
                </Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) =>
                      setFormData({ ...formData, color: e.target.value })
                    }
                    className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                  />
                  <span className="text-sm text-gray-600">{formData.color}</span>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.billable}
                    onChange={(e) =>
                      setFormData({ ...formData, billable: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-gray-300 text-blue-600"
                  />
                  <span className="text-sm font-medium text-gray-900">
                    Marcar como facturable
                  </span>
                </label>
              </div>

              <div>
                <Label className="block text-sm font-medium text-gray-900 mb-2">
                  Descripción
                </Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Descripción del proyecto..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  rows={3}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowProjectModal(false)}
                  className="flex-1"
                  disabled={isSaving}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  disabled={isSaving}
                >
                  {isSaving ? "Guardando..." : "Guardar"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
      <AIIndicator context="projects" position="top-right" variant="badge" />
    </div>
  )
}