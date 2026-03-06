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
import { getTeams, createTeam, updateTeam, deleteTeam, getTeamMembers, removeTeamMember, getUsers, addTeamMember, updateTeamMember } from "@/lib/api"
import type { Team, TeamMember } from "@/types"
import type { ApiUser } from "@/lib/api"
import { format } from "date-fns"
import { Plus, Edit2, Trash2, Users, ArrowLeft, X } from "lucide-react"

export default function TeamsPage() {
  const { isAuthenticated, user } = useAuth()
  const [view, setView] = useState<"dashboard" | "detail">("dashboard")
  const [teams, setTeams] = useState<Team[]>([])
  const [teamMembers, setTeamMembers] = useState<Record<string, TeamMember[]>>({})
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [showTeamModal, setShowTeamModal] = useState(false)
  const [selectedTeamForEdit, setSelectedTeamForEdit] = useState<Team | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [availableUsers, setAvailableUsers] = useState<ApiUser[]>([])
  const [modalMembers, setModalMembers] = useState<TeamMember[]>([])
  const [selectedUserId, setSelectedUserId] = useState<string>("")
  const [selectedRole, setSelectedRole] = useState<string>("Member")

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  })

  const fetchTeams = async () => {
    if (!isAuthenticated || !user?.id) return

    setIsLoading(true)
    try {
      const data = await getTeams()
      setTeams(data)

      // Obtener miembros para cada equipo
      const membersPromises = data.map(async (team) => {
        try {
          const members = await getTeamMembers(team.id)
          return { teamId: team.id, members }
        } catch (error) {
          console.error(`Error fetching members for team ${team.id}:`, error)
          return { teamId: team.id, members: [] }
        }
      })

      const membersResults = await Promise.all(membersPromises)
      const membersMap: Record<string, TeamMember[]> = {}

      membersResults.forEach(({ teamId, members }) => {
        membersMap[teamId] = members
      })

      setTeamMembers(membersMap)
    } catch (error) {
      console.error("Error fetching teams:", error)
      setMessage({ type: "error", text: "Error al cargar los equipos" })
    } finally {
      setIsLoading(false)
    }
  }

  const fetchAvailableUsers = async () => {
    try {
      const users = await getUsers()
      setAvailableUsers(users)
    } catch (error) {
      console.error("Error fetching users:", error)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      fetchTeams()
      fetchAvailableUsers()
    }
  }, [isAuthenticated, user?.id])

  const openModal = (team?: Team) => {
    if (team) {
      setSelectedTeamForEdit(team)
      setFormData({
        name: team.name,
        description: team.description || "",
      })
      setModalMembers(teamMembers[team.id] || [])
    } else {
      setSelectedTeamForEdit(null)
      setFormData({
        name: "",
        description: "",
      })
      setModalMembers([])
    }
    setSelectedUserId("")
    setSelectedRole("Member")
    setShowTeamModal(true)
  }

  const handleSaveTeam = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)

    if (!formData.name.trim()) {
      setMessage({ type: "error", text: "El nombre del equipo es requerido" })
      return
    }

    setIsSaving(true)
    try {
      if (selectedTeamForEdit) {
        // Update
        await updateTeam(selectedTeamForEdit.id, {
          name: formData.name,
          description: formData.description,
          createdAt: selectedTeamForEdit.createdAt,
          createdBy: selectedTeamForEdit.createdBy,
        })
        setTeams((prev) =>
          prev.map((t) =>
            t.id === selectedTeamForEdit.id
              ? {
                  ...t,
                  name: formData.name,
                  description: formData.description,
                }
              : t
          )
        )
        setTeamMembers((prev) => ({
          ...prev,
          [selectedTeamForEdit.id]: modalMembers,
        }))
        if (selectedTeam?.id === selectedTeamForEdit.id) {
          setSelectedTeam((prev) =>
            prev
              ? { ...prev, name: formData.name, description: formData.description, members: modalMembers }
              : null
          )
        }
        setMessage({ type: "success", text: "Equipo actualizado correctamente" })
      } else {
        // Create
        const newTeam = await createTeam({
          name: formData.name,
          description: formData.description,
        })
        setTeams((prev) => [newTeam, ...prev])
        setTeamMembers((prev) => ({ ...prev, [newTeam.id]: modalMembers }))
        setMessage({ type: "success", text: "Equipo creado correctamente" })
      }
      setShowTeamModal(false)
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error al guardar el equipo",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleAddMember = async () => {
    if (!selectedUserId || !selectedTeamForEdit) {
      setMessage({ type: "error", text: "Selecciona un usuario" })
      return
    }

    // Verificar si el usuario ya está en el equipo
    if (modalMembers.some((m) => m.userId === selectedUserId)) {
      setMessage({ type: "error", text: "Este usuario ya está en el equipo" })
      return
    }

    try {
      const newMember = await addTeamMember(selectedTeamForEdit.id, {
        userId: selectedUserId,
        role: selectedRole,
      })
      setModalMembers((prev) => [...prev, newMember])
      setSelectedUserId("")
      setSelectedRole("Member")
      setMessage({ type: "success", text: "Miembro agregado al equipo" })
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error al agregar miembro",
      })
    }
  }

  const handleRemoveModalMember = async (memberId: string) => {
    if (!selectedTeamForEdit) return

    try {
      await removeTeamMember(selectedTeamForEdit.id, memberId)
      setModalMembers((prev) => prev.filter((m) => m.id !== memberId))
      setMessage({ type: "success", text: "Miembro removido" })
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error al remover miembro",
      })
    }
  }

  const handleUpdateMemberRole = async (memberId: string, newRole: string) => {
    if (!selectedTeamForEdit) return

    try {
      const updated = await updateTeamMember(selectedTeamForEdit.id, memberId, {
        role: newRole,
      })
      setModalMembers((prev) =>
        prev.map((m) => (m.id === memberId ? updated : m))
      )
      setMessage({ type: "success", text: "Rol actualizado" })
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error al actualizar rol",
      })
    }
  }

  const handleDeleteTeam = async (id: string) => {
    if (!confirm("¿Estás seguro de que deseas eliminar este equipo?")) return

    try {
      await deleteTeam(id)
      setTeams((prev) => prev.filter((t) => t.id !== id))
      setTeamMembers((prev) => {
        const newMembers = { ...prev }
        delete newMembers[id]
        return newMembers
      })
      setMessage({ type: "success", text: "Equipo eliminado correctamente" })
      if (selectedTeam?.id === id) {
        setSelectedTeam(null)
        setView("dashboard")
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error al eliminar el equipo",
      })
    }
  }

  const handleRemoveMember = async (teamId: string, memberId: string) => {
    if (!confirm("¿Estás seguro de que deseas eliminar este miembro?")) return

    try {
      await removeTeamMember(teamId, memberId)
      setTeamMembers((prev) => ({
        ...prev,
        [teamId]: (prev[teamId] || []).filter((m) => m.id !== memberId),
      }))
      setMessage({ type: "success", text: "Miembro removido correctamente" })
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error al remover miembro",
      })
    }
  }

  const selectTeam = async (team: Team) => {
    setSelectedTeam(team)
    setView("detail")
  }

  const filteredTeams = teams.filter((team) =>
    team.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Acceso requerido</h2>
            <p className="text-gray-600 mb-6">Por favor inicia sesión para ver tus equipos.</p>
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

        {view === "dashboard" ? (
          <>
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Equipos</h1>
                <p className="text-gray-600 mt-2">Gestiona todos tus equipos de trabajo</p>
              </div>
              <Button
                onClick={() => openModal()}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Nuevo Equipo
              </Button>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                <p className="text-sm font-medium text-blue-900 mb-2">Total de Equipos</p>
                <p className="text-3xl font-bold text-blue-900">{teams.length}</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-6 border border-purple-200">
                <p className="text-sm font-medium text-purple-900 mb-2">Total de Miembros</p>
                <p className="text-3xl font-bold text-purple-900">
                  {Object.values(teamMembers).reduce((sum, members) => sum + members.length, 0)}
                </p>
              </div>
            </div>

            {/* Search */}
            <div className="mb-8">
              <Input
                type="text"
                placeholder="Buscar equipos por nombre..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Teams Grid */}
            {isLoading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : filteredTeams.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
                <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No hay equipos</h3>
                <p className="text-gray-600 mb-6">Comienza creando tu primer equipo.</p>
                <button
                  onClick={() => openModal()}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Crear Equipo
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredTeams.map((team) => (
                  <div
                    key={team.id}
                    className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{team.name}</h3>
                        {team.description && (
                          <p className="text-sm text-gray-600 mt-1">{team.description}</p>
                        )}
                      </div>
                      <Badge variant="secondary">
                        {teamMembers[team.id]?.length || 0} miembros
                      </Badge>
                    </div>

                    <div className="text-sm text-gray-600 mb-6">
                      <p>Creado: {format(new Date(team.createdAt), "dd/MM/yyyy")}</p>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => selectTeam(team)}
                        className="flex-1 flex items-center justify-center gap-2 text-blue-600 hover:text-blue-900"
                      >
                        <Users className="w-4 h-4" />
                        Ver Detalles
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openModal(team)}
                        className="flex items-center justify-center gap-2 text-blue-600 hover:text-blue-900"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteTeam(team.id)}
                        className="flex items-center justify-center gap-2 text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            {/* Team Detail View */}
            <div className="mb-8 flex items-center gap-4">
              <Button
                variant="outline"
                onClick={() => {
                  setView("dashboard")
                  setSelectedTeam(null)
                }}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver
              </Button>
              <h1 className="text-3xl font-bold text-gray-900">
                {selectedTeam?.name}
              </h1>
            </div>

            {selectedTeam?.description && (
              <div className="bg-gray-50 rounded-lg p-4 mb-8 border border-gray-200">
                <p className="text-gray-700">{selectedTeam.description}</p>
              </div>
            )}

            {/* Team Members */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Miembros del Equipo</h2>
                <Badge variant="default">
                  {teamMembers[selectedTeam?.id || ""]?.length || 0} miembros
                </Badge>
              </div>

              {isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (teamMembers[selectedTeam?.id || ""]?.length || 0) === 0 ? (
                <div className="text-center py-8 text-gray-600">
                  <p>Este equipo no tiene miembros aún.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Nombre
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Email
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Rol
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Se unió
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Acción
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {(teamMembers[selectedTeam?.id || ""] || []).map((member) => (
                        <tr key={member.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">
                            {member.name}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">{member.email}</td>
                          <td className="px-6 py-4 text-sm">
                            <Badge variant="outline">{member.role || "Miembro"}</Badge>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {format(new Date(member.joinedAt), "dd/MM/yyyy")}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                handleRemoveMember(selectedTeam?.id || "", member.id)
                              }
                              className="text-red-600 hover:text-red-900"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Team Modal */}
      {showTeamModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
              <h2 className="text-xl font-semibold text-gray-900">
                {selectedTeamForEdit ? "Editar Equipo" : "Nuevo Equipo"}
              </h2>
              <button
                onClick={() => setShowTeamModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveTeam} className="p-6 space-y-6">
              {/* Basic Info */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Información del Equipo</h3>
                <div className="space-y-4">
                  <div>
                    <Label className="block text-sm font-medium text-gray-900 mb-2">
                      Nombre del Equipo
                    </Label>
                    <Input
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Nombre del equipo"
                    />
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
                      placeholder="Descripción del equipo..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      rows={3}
                    />
                  </div>
                </div>
              </div>

              {/* Members Management */}
              {selectedTeamForEdit && (
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Gestión de Miembros</h3>

                  {/* Add Member Section */}
                  <div className="bg-gray-50 rounded-lg p-4 mb-6 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <Label className="block text-sm font-medium text-gray-900 mb-2">
                          Seleccionar Usuario
                        </Label>
                        <select
                          value={selectedUserId}
                          onChange={(e) => setSelectedUserId(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="">-- Selecciona un usuario --</option>
                          {availableUsers
                            .filter((u) => !modalMembers.some((m) => m.userId === u.id.toString()))
                            .map((user) => (
                              <option key={user.id} value={user.id.toString()}>
                                {user.userName} ({user.email})
                              </option>
                            ))}
                        </select>
                      </div>
                      <div>
                        <Label className="block text-sm font-medium text-gray-900 mb-2">
                          Rol
                        </Label>
                        <select
                          value={selectedRole}
                          onChange={(e) => setSelectedRole(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="Member">Miembro</option>
                          <option value="Manager">Gerente</option>
                          <option value="Admin">Administrador</option>
                        </select>
                      </div>
                    </div>
                    <Button
                      type="button"
                      onClick={handleAddMember}
                      className="w-full bg-green-600 hover:bg-green-700 text-white flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Agregar Miembro
                    </Button>
                  </div>

                  {/* Members List */}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">
                      Miembros del Equipo ({modalMembers.length})
                    </h4>
                    {modalMembers.length === 0 ? (
                      <div className="text-center py-6 bg-gray-50 rounded-lg border border-gray-200">
                        <Users className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">No hay miembros en este equipo</p>
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {modalMembers.map((member) => (
                          <div
                            key={member.id}
                            className="flex items-center justify-between bg-gray-50 rounded-lg p-3 border border-gray-200"
                          >
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {member.name}
                              </p>
                              <p className="text-xs text-gray-600 truncate">{member.email}</p>
                            </div>
                            <div className="flex items-center gap-2 ml-3">
                              <select
                                value={member.role}
                                onChange={(e) =>
                                  handleUpdateMemberRole(member.id, e.target.value)
                                }
                                className="text-xs px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              >
                                <option value="Member">Miembro</option>
                                <option value="Manager">Gerente</option>
                                <option value="Admin">Admin</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => handleRemoveModalMember(member.id)}
                                className="p-1 text-red-600 hover:text-red-900 transition-colors"
                                title="Remover miembro"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Form Actions */}
              <div className="flex gap-3 pt-6 border-t border-gray-200">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowTeamModal(false)}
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
      <AIIndicator context="teams" position="top-right" variant="badge" />
    </div>
  )
}