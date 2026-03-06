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
import { getTeams, getTeamMembers, getAvailability, createAvailability, updateAvailability } from "@/lib/api"
import type { Team, TeamMember, Availability, AvailabilityType } from "@/types"
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isToday, isWeekend, startOfWeek, endOfWeek, addWeeks, subWeeks } from "date-fns"
import { es } from "date-fns/locale"
import { Calendar, Users, Clock, ChevronLeft, ChevronRight, AlertCircle, X } from "lucide-react"

const AVAILABILITY_TYPES: { value: AvailabilityType; label: string; color: string }[] = [
  { value: 'full', label: 'Disponibilidad Completa', color: 'bg-green-100 border-green-300' },
  { value: 'partial', label: 'Disponibilidad Parcial', color: 'bg-yellow-100 border-yellow-300' },
  { value: 'vacation', label: 'Vacaciones', color: 'bg-red-100 border-red-300' },
  { value: 'sick', label: 'Enfermedad', color: 'bg-orange-100 border-orange-300' },
  { value: 'training', label: 'Capacitación', color: 'bg-blue-100 border-blue-300' },
  { value: 'custom', label: 'Personalizado', color: 'bg-gray-100 border-gray-300' },
]

interface AvailabilityModalData {
  hours: number
  type: AvailabilityType
  notes: string
}

export default function TeamAvailabilityPage() {
  const { isAuthenticated, user } = useAuth()
  const [teams, setTeams] = useState<Team[]>([])
  const [selectedTeam, setSelectedTeam] = useState<string>("")
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [availabilities, setAvailabilities] = useState<Availability[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<"month" | "week">("month")
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedMemberId, setSelectedMemberId] = useState<string>("")
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [searchMember, setSearchMember] = useState("")
  const [editingAvailability, setEditingAvailability] = useState<Availability | null>(null)
  const [modalData, setModalData] = useState<AvailabilityModalData>({
    hours: 8,
    type: 'full',
    notes: '',
  })

  const fetchTeamsData = async () => {
    if (!isAuthenticated || !user?.id) return

    setIsLoading(true)
    try {
      const teamsData = await getTeams()
      setTeams(teamsData)

      if (teamsData.length > 0) {
        const firstTeamId = teamsData[0].id
        setSelectedTeam(firstTeamId)
        await fetchTeamData(firstTeamId)
      }
    } catch (error) {
      console.error("Error fetching teams:", error)
      setMessage({ type: "error", text: "Error al cargar los equipos" })
    } finally {
      setIsLoading(false)
    }
  }

  const fetchTeamData = async (teamId: string) => {
    try {
      const [membersData, availabilityData] = await Promise.all([
        getTeamMembers(teamId),
        getAvailability({}),
      ])

      setTeamMembers(membersData)
      setAvailabilities(availabilityData)
    } catch (error) {
      console.error("Error fetching team data:", error)
      setMessage({ type: "error", text: "Error al cargar datos del equipo" })
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      fetchTeamsData()
    }
  }, [isAuthenticated, user?.id])

  useEffect(() => {
    if (selectedTeam && isAuthenticated) {
      fetchTeamData(selectedTeam)
    }
  }, [selectedTeam, isAuthenticated])

  const handleOpenEditModal = (memberId: string, date: Date, availability?: Availability) => {
    setSelectedMemberId(memberId)
    setSelectedDate(date)
    setEditingAvailability(availability || null)
    if (availability) {
      setModalData({
        hours: availability.hours,
        type: availability.type || 'full',
        notes: availability.notes || '',
      })
    } else {
      setModalData({ hours: 8, type: 'full', notes: '' })
    }
    setShowEditModal(true)
  }

  const handleSaveAvailability = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)

    if (!selectedMemberId || !selectedDate || modalData.hours < 0 || modalData.hours > 24) {
      setMessage({ type: "error", text: "Datos inválidos. Las horas deben estar entre 0 y 24." })
      return
    }

    setIsSaving(true)
    try {
      const availabilityData = {
        teamMemberId: selectedMemberId,
        date: selectedDate,
        hours: modalData.hours,
        type: modalData.type,
        notes: modalData.notes,
      }

      if (editingAvailability) {
        await updateAvailability(editingAvailability.id, availabilityData as Partial<Availability>)
        setAvailabilities((prev) =>
          prev.map((a) =>
            a.id === editingAvailability.id
              ? { ...a, ...availabilityData, createdAt: a.createdAt }
              : a
          )
        )
        setMessage({ type: "success", text: "Disponibilidad actualizada" })
      } else {
        const newAvailability = await createAvailability(availabilityData as Omit<Availability, 'id' | 'createdAt'>)
        setAvailabilities((prev) => [...prev, newAvailability])
        setMessage({ type: "success", text: "Disponibilidad creada" })
      }
      setShowEditModal(false)
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Error al guardar disponibilidad",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const getMemberAvailability = (memberId: string, date: Date): Availability | undefined => {
    return availabilities.find(
      (a) =>
        a.teamMemberId === memberId &&
        format(new Date(a.date), "yyyy-MM-dd") === format(date, "yyyy-MM-dd")
    )
  }

  const getAvailabilityColor = (availability: Availability | undefined): string => {
    if (!availability) return "bg-red-100 border-red-300 text-red-900"
    
    switch (availability.type) {
      case 'full':
        return availability.hours >= 6 ? "bg-green-100 border-green-300 text-green-900" : "bg-yellow-100 border-yellow-300 text-yellow-900"
      case 'vacation':
        return "bg-red-100 border-red-300 text-red-900"
      case 'sick':
        return "bg-orange-100 border-orange-300 text-orange-900"
      case 'training':
        return "bg-blue-100 border-blue-300 text-blue-900"
      case 'partial':
        return "bg-yellow-100 border-yellow-300 text-yellow-900"
      default:
        return "bg-gray-100 border-gray-300 text-gray-900"
    }
  }

  const getTotalHoursForMember = (memberId: string): number => {
    return availabilities
      .filter((a) => a.teamMemberId === memberId)
      .reduce((sum, a) => sum + a.hours, 0)
  }

  const getTeamCapacity = (date: Date): number => {
    return availabilities
      .filter((a) => format(new Date(a.date), "yyyy-MM-dd") === format(date, "yyyy-MM-dd"))
      .reduce((sum, a) => sum + a.hours, 0)
  }

  const getDaysToRender = (): Date[] => {
    if (viewMode === "month") {
      const start = startOfMonth(currentDate)
      const end = endOfMonth(currentDate)
      return eachDayOfInterval({ start, end })
    } else {
      const start = startOfWeek(currentDate, { weekStartsOn: 1 })
      const end = endOfWeek(currentDate, { weekStartsOn: 1 })
      return eachDayOfInterval({ start, end })
    }
  }

  const filteredMembers = teamMembers.filter((m) =>
    m.name.toLowerCase().includes(searchMember.toLowerCase())
  )

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Acceso requerido</h2>
            <p className="text-gray-600 mb-6">Por favor inicia sesión para ver la disponibilidad.</p>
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

  const days = getDaysToRender()
  const dayHeaders = viewMode === "month" 
    ? ["Lun", "Mar", "Mié", "Jue", "Vie", "Sab", "Dom"]
    : ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]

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

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Disponibilidad del Equipo</h1>
          <p className="text-gray-600 mt-2">Gestiona la disponibilidad de los miembros del equipo</p>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div>
            <Label className="block text-sm font-medium text-gray-900 mb-2">Equipo</Label>
            <select
              value={selectedTeam}
              onChange={(e) => setSelectedTeam(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Selecciona un equipo</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label className="block text-sm font-medium text-gray-900 mb-2">Buscar Miembro</Label>
            <Input
              type="text"
              placeholder="Buscar..."
              value={searchMember}
              onChange={(e) => setSearchMember(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <Label className="block text-sm font-medium text-gray-900 mb-2">Vista</Label>
            <div className="flex gap-2">
              <Button
                variant={viewMode === "month" ? "default" : "outline"}
                onClick={() => setViewMode("month")}
                size="sm"
                className={viewMode === "month" ? "bg-blue-600 hover:bg-blue-700 text-white flex-1" : "flex-1"}
              >
                Mes
              </Button>
              <Button
                variant={viewMode === "week" ? "default" : "outline"}
                onClick={() => setViewMode("week")}
                size="sm"
                className={viewMode === "week" ? "bg-blue-600 hover:bg-blue-700 text-white flex-1" : "flex-1"}
              >
                Semana
              </Button>
            </div>
          </div>

          <div className="flex items-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentDate(viewMode === "month" ? new Date(currentDate.getFullYear(), currentDate.getMonth() - 1) : subWeeks(currentDate, 1))}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <div className="flex-1 text-center">
              <p className="text-sm font-medium text-gray-900">
                {format(currentDate, viewMode === "month" ? "MMMM yyyy" : "'Semana del' d 'de' MMMM", { locale: es })}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentDate(viewMode === "month" ? new Date(currentDate.getFullYear(), currentDate.getMonth() + 1) : addWeeks(currentDate, 1))}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Statistics */}
        {selectedTeam && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <p className="text-sm font-medium text-blue-900 mb-1">Miembros del Equipo</p>
              <p className="text-2xl font-bold text-blue-900">{filteredMembers.length}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <p className="text-sm font-medium text-green-900 mb-1">Capacidad Total</p>
              <p className="text-2xl font-bold text-green-900">
                {days.reduce((sum, day) => sum + getTeamCapacity(day), 0)}h
              </p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
              <p className="text-sm font-medium text-purple-900 mb-1">Promedio por Miembro</p>
              <p className="text-2xl font-bold text-purple-900">
                {filteredMembers.length > 0
                  ? Math.round(filteredMembers.reduce((sum, m) => sum + getTotalHoursForMember(m.id), 0) / filteredMembers.length)
                  : 0}h
              </p>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <Users className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay miembros</h3>
            <p className="text-gray-600">Agrega miembros al equipo para ver su disponibilidad.</p>
          </div>
        ) : (
          // Calendar Grid - CORREGIDO
          <div className="bg-white rounded-lg border border-gray-200 overflow-x-auto">
            <div className="min-w-max">
              {/* Calendar Header */}
              <div className="grid border-b border-gray-200" style={{ gridTemplateColumns: `200px repeat(${days.length}, minmax(120px, 1fr))` }}>
                <div className="bg-gray-50 p-4 font-semibold text-sm text-gray-900 sticky left-0 z-10 border-r border-gray-200">
                  Miembro
                </div>
                {days.map((date, idx) => (
                  <div key={format(date, "yyyy-MM-dd")} className="bg-gray-50 p-3 text-center border-r border-gray-200 last:border-r-0">
                    <div className="font-semibold text-sm text-gray-900">{dayHeaders[idx % 7]}</div>
                    <div className={`text-sm ${isToday(date) ? 'text-blue-600 font-bold' : 'text-gray-600'}`}>
                      {format(date, "d")}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {getTeamCapacity(date)}h
                    </div>
                  </div>
                ))}
              </div>

              {/* Calendar Body */}
              <div className="divide-y divide-gray-200">
                {filteredMembers.map((member) => (
                  <div
                    key={member.id}
                    className="grid hover:bg-gray-50 transition-colors"
                    style={{ gridTemplateColumns: `200px repeat(${days.length}, minmax(120px, 1fr))` }}
                  >
                    {/* Member Name Column */}
                    <div className="bg-white p-4 font-medium text-sm text-gray-900 sticky left-0 z-10 border-r border-gray-200 flex items-center justify-between">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{member.name}</p>
                        <p className="text-xs text-gray-600 truncate">{member.email}</p>
                      </div>
                      <Badge variant="outline" className="ml-2 text-xs flex-shrink-0 bg-blue-50">
                        {getTotalHoursForMember(member.id)}h
                      </Badge>
                    </div>

                    {/* Availability Cells */}
                    {days.map((date) => {
                      const availability = getMemberAvailability(member.id, date)
                      const isWeekendDay = isWeekend(date)
                      const colorClass = isWeekendDay ? "bg-gray-50 text-gray-400" : getAvailabilityColor(availability)

                      return (
                        <div
                          key={`${member.id}-${date}`}
                          onClick={() => !isWeekendDay && handleOpenEditModal(member.id, date, availability)}
                          className={`${colorClass} p-3 border-r border-gray-200 last:border-r-0 min-h-20 flex flex-col justify-center items-center text-center transition-all ${
                            !isWeekendDay ? 'cursor-pointer hover:shadow-md hover:z-10 hover:relative hover:scale-105' : ''
                          }`}
                        >
                          {isWeekendDay ? (
                            <span className="text-xs">Fin de semana</span>
                          ) : (
                            <>
                              <div className="font-bold text-lg mb-1">
                                {availability?.hours || 0}h
                              </div>
                              <div className="text-xs opacity-75 line-clamp-2">
                                {availability ? 
                                  AVAILABILITY_TYPES.find(t => t.value === availability.type)?.label.split(' ')[0] : 
                                  'No registrado'
                                }
                              </div>
                            </>
                          )}
                        </div>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Edit Availability Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                Editar Disponibilidad
              </h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAvailability} className="p-6 space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-900 mb-2">
                  {teamMembers.find(m => m.id === selectedMemberId)?.name} - {selectedDate && format(selectedDate, "dd/MM/yyyy")}
                </p>
              </div>

              <div>
                <Label className="block text-sm font-medium text-gray-900 mb-2">
                  Horas Disponibles (0-24)
                </Label>
                <Input
                  type="number"
                  min="0"
                  max="24"
                  step="0.5"
                  value={modalData.hours}
                  onChange={(e) =>
                    setModalData({ ...modalData, hours: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <Label className="block text-sm font-medium text-gray-900 mb-2">
                  Tipo de Disponibilidad
                </Label>
                <select
                  value={modalData.type}
                  onChange={(e) =>
                    setModalData({ ...modalData, type: e.target.value as AvailabilityType })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {AVAILABILITY_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label className="block text-sm font-medium text-gray-900 mb-2">
                  Notas (opcional)
                </Label>
                <Textarea
                  value={modalData.notes}
                  onChange={(e) =>
                    setModalData({ ...modalData, notes: e.target.value })
                  }
                  placeholder="Observaciones..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  rows={2}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowEditModal(false)}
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
      <AIIndicator context="team-availability" position="top-right" variant="badge" />
    </div>
  )
}