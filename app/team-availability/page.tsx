"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { LoginModal } from "@/components/login-modal"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth"
import { getTeams, getTeamMembers, getAvailability, createAvailability, updateAvailability } from "@/lib/api"
import type { Team, TeamMember, Availability } from "@/types"
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isToday, isWithinInterval } from "date-fns"
import { es } from "date-fns/locale"
import { Calendar, Users, Clock } from "lucide-react"

export default function TeamAvailabilityPage() {
  const { isAuthenticated, user } = useAuth()
  const [teams, setTeams] = useState<Team[]>([])
  const [selectedTeam, setSelectedTeam] = useState<string>("")
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [availabilities, setAvailabilities] = useState<Availability[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar")
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null)
  const [showMemberDetails, setShowMemberDetails] = useState(false)

  // Fetch teams and availability data
  const fetchData = async () => {
    if (!isAuthenticated || !user?.id) return

    setIsLoading(true)
    try {
      const teamsData = await getTeams()
      setTeams(teamsData)

      if (teamsData.length > 0) {
        const firstTeamId = teamsData[0].id
        setSelectedTeam(firstTeamId)

        const [membersData, availabilityData] = await Promise.all([
          getTeamMembers(firstTeamId),
          getAvailability({ TeamMemberId: firstTeamId }),
        ])

        setTeamMembers(membersData)
        setAvailabilities(availabilityData)
      }
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      fetchData()
    }
  }, [isAuthenticated, user?.id])

  // Fetch team members when selected team changes
  useEffect(() => {
    if (!selectedTeam || !isAuthenticated) return

    const fetchTeamData = async () => {
      setIsLoading(true)
      try {
        const [membersData, availabilityData] = await Promise.all([
          getTeamMembers(selectedTeam),
          getAvailability({ TeamMemberId: selectedTeam }),
        ])

        setTeamMembers(membersData)
        setAvailabilities(availabilityData)
      } catch (error) {
        console.error("Error fetching team data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchTeamData()
  }, [selectedTeam, isAuthenticated])

  // Get calendar days
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const calendarDays = eachDayOfInterval({ start: monthStart, end: monthEnd })

  // Get availability for a specific member and date
  const getMemberAvailability = (memberId: string, date: Date) => {
    return availabilities.find(
      (avail) =>
        avail.teamMemberId === memberId &&
        format(new Date(avail.date), "yyyy-MM-dd") === format(date, "yyyy-MM-dd")
    )
  }

  // Get total hours for the month
  const getTotalHours = (memberId: string) => {
    return availabilities
      .filter((avail) => avail.teamMemberId === memberId)
      .reduce((sum, avail) => sum + avail.hours, 0)
  }

  // Get availability status
  const getAvailabilityStatus = (hours: number) => {
    if (hours === 0) return { label: "Libre", color: "bg-green-100 border-green-200", textColor: "text-green-800" }
    if (hours < 4) return { label: "Parcial", color: "bg-yellow-100 border-yellow-200", textColor: "text-yellow-800" }
    if (hours < 8) return { label: "Ocupado", color: "bg-orange-100 border-orange-200", textColor: "text-orange-800" }
    return { label: "Vacaciones", color: "bg-red-100 border-red-200", textColor: "text-red-800" }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Acceso requerido</h2>
            <p className="text-gray-600 mb-6">Por favor inicia sesión para ver la disponibilidad del equipo.</p>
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
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Disponibilidad del Equipo</h1>
            <p className="text-gray-600 mt-2">Visualiza la disponibilidad de los miembros del equipo</p>
          </div>
        </div>

        {/* Team Selection and View Toggle */}
        <div className="flex justify-between items-center gap-4 mb-6">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">Seleccionar Equipo</label>
            <select
              value={selectedTeam}
              onChange={(e) => setSelectedTeam(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Selecciona un equipo</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 items-end">
            <Button
              variant={viewMode === "calendar" ? "default" : "outline"}
              onClick={() => setViewMode("calendar")}
              className={viewMode === "calendar" ? "bg-blue-600 hover:bg-blue-700" : ""}
            >
              <Calendar className="w-4 h-4 mr-2" />
              Calendario
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              onClick={() => setViewMode("list")}
              className={viewMode === "list" ? "bg-blue-600 hover:bg-blue-700" : ""}
            >
              <Users className="w-4 h-4 mr-2" />
              Lista
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : teamMembers.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <Users className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay miembros en el equipo</h3>
            <p className="text-gray-600">Agrega miembros al equipo para ver su disponibilidad.</p>
          </div>
        ) : viewMode === "calendar" ? (
          // Calendar View
          <div className="space-y-6">
            {/* Calendar Navigation */}
            <div className="flex justify-between items-center bg-gray-50 p-4 rounded-lg border border-gray-200">
              <Button
                variant="outline"
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
              >
                ← Anterior
              </Button>
              <h2 className="text-xl font-bold text-gray-900">
                {format(currentMonth, "MMMM yyyy", { locale: es })}
              </h2>
              <Button
                variant="outline"
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
              >
                Siguiente →
              </Button>
            </div>

            {/* Team Members Calendar */}
            <div className="space-y-8">
              {teamMembers.map((member) => (
                <div key={member.id} className="bg-white border border-gray-200 rounded-lg p-6">
                  <div
                    className="flex items-center justify-between mb-4 cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors"
                    onClick={() => {
                      setSelectedMember(member)
                      setShowMemberDetails(true)
                    }}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                        <Users className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{member.name}</h3>
                        <p className="text-sm text-gray-600">{member.email}</p>
                      </div>
                    </div>
                    <Badge variant="secondary">{member.role}</Badge>
                  </div>

                  {/* Mini Calendar Grid */}
                  <div className="grid grid-cols-7 gap-2">
                    {/* Day headers */}
                    {["Lun", "Mar", "Mié", "Jue", "Vie", "Sab", "Dom"].map((day) => (
                      <div key={day} className="text-center text-xs font-semibold text-gray-600 py-2">
                        {day}
                      </div>
                    ))}

                    {/* Calendar days */}
                    {calendarDays.map((day) => {
                      const availability = getMemberAvailability(member.id, day)
                      const status = getAvailabilityStatus(availability?.hours || 0)
                      const isCurrentDay = isToday(day)

                      return (
                        <div
                          key={day.toString()}
                          className={`p-2 rounded border text-center text-xs cursor-pointer hover:shadow-md transition-all ${
                            isCurrentDay ? "ring-2 ring-blue-500" : ""
                          } ${status.color}`}
                        >
                          <div className="font-semibold text-gray-900">{format(day, "d")}</div>
                          <div className={`text-xs ${status.textColor}`}>
                            {availability ? `${availability.hours}h` : "Libre"}
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div className="mt-4 text-sm text-gray-600">
                    Total de horas en {format(currentMonth, "MMMM", { locale: es })}: <span className="font-bold text-gray-900">{getTotalHours(member.id)}h</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          // List View
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Miembro del Equipo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Rol
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Total de Horas
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {teamMembers.map((member) => {
                    const totalHours = getTotalHours(member.id)
                    const status = getAvailabilityStatus(totalHours)

                    return (
                      <tr key={member.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                              <Users className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">{member.name}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {member.role}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {member.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-gray-400" />
                            <span className="text-sm font-medium text-gray-900">{totalHours}h</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge className={status.color}>{status.label}</Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedMember(member)
                              setShowMemberDetails(true)
                            }}
                            className="text-blue-600 hover:text-blue-900 hover:bg-blue-50"
                          >
                            Ver Detalles
                          </Button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Member Details Modal */}
      {showMemberDetails && selectedMember && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Detalles de Disponibilidad</h2>
              <button
                onClick={() => setShowMemberDetails(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Miembro</p>
                <p className="text-lg font-semibold text-gray-900">{selectedMember.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Email</p>
                <p className="text-sm text-gray-600">{selectedMember.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Rol</p>
                <p className="text-sm text-gray-600">{selectedMember.role}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Total de Horas Este Mes</p>
                <p className="text-2xl font-bold text-blue-600">{getTotalHours(selectedMember.id)}h</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 mb-3">Disponibilidad por Semana</p>
                <div className="space-y-2">
                  {[1, 2, 3, 4].map((week) => {
                    const weekStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1 + (week - 1) * 7)
                    const weekEnd = new Date(weekStart)
                    weekEnd.setDate(weekEnd.getDate() + 6)
                    const weekAvailabilities = availabilities.filter(
                      (avail) =>
                        avail.teamMemberId === selectedMember.id &&
                        isWithinInterval(new Date(avail.date), { start: weekStart, end: weekEnd })
                    )
                    const weekHours = weekAvailabilities.reduce((sum, a) => sum + a.hours, 0)

                    return (
                      <div key={week} className="flex justify-between items-center bg-gray-50 p-3 rounded">
                        <span className="text-sm text-gray-600">Semana {week}</span>
                        <span className="text-sm font-semibold text-gray-900">{weekHours}h</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-6 border-t border-gray-200">
              <Button
                variant="outline"
                onClick={() => setShowMemberDetails(false)}
                className="flex-1"
              >
                Cerrar
              </Button>
              <Button
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() => {
                  // TODO: Implement edit availability functionality
                  setShowMemberDetails(false)
                }}
              >
                Editar Disponibilidad
              </Button>
            </div>
          </div>
        </div>
      )}

      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  )
}
