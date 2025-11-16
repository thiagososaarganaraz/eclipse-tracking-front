"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { TeamDashboard } from "@/components/team-dashboard"
import { TeamDetail } from "@/components/team-detail"
import { TeamAvailabilityCalendar } from "@/components/team-availability-calendar"
import { LoginModal } from "@/components/login-modal"
import { useAuth } from "@/lib/auth"
import { getTeams, removeTeamMember, getAvailability, createAvailability, updateAvailability, getTeamMembers } from "@/lib/api"
import type { Team, Availability, TeamMember } from "@/types"

export default function TeamsPage() {
  const { isAuthenticated, user } = useAuth()
  const [view, setView] = useState<"dashboard" | "detail" | "availability">("dashboard")
  const [teams, setTeams] = useState<Team[]>([])
  const [teamMembers, setTeamMembers] = useState<Record<string, TeamMember[]>>({}) // Cambiado a objeto por teamId
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null)
  const [availability, setAvailability] = useState<Availability[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)

  const fetchTeams = async () => {
    if (!isAuthenticated) return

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
    } finally {
      setIsLoading(false)
    }
  }

  const fetchAvailability = async (teamId: string) => {
    if (!isAuthenticated) return

    setIsLoading(true)
    try {
      const teamMembersList = teamMembers[teamId] || []
      const memberIds = teamMembersList.map((m) => m.id)
      
      if (memberIds.length === 0) {
        setAvailability([])
        return
      }

      const data = await Promise.all(
        memberIds.map((memberId) =>
          getAvailability({
            TeamMemberId: memberId, // Corregido el nombre del parámetro
          })
        )
      )
      setAvailability(data.flat())
    } catch (error) {
      console.error("Error fetching availability:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      fetchTeams()
    }
  }, [isAuthenticated])

  const handleSelectTeam = (team: Team) => {
    setSelectedTeam({
      ...team,
      members: teamMembers[team.id] || [] // Agregar miembros al equipo seleccionado
    })
    setView("detail")
  }

  const handleViewAvailability = () => {
    if (selectedTeam) {
      fetchAvailability(selectedTeam.id)
      setView("availability")
    }
  }

  const handleUpdateAvailability = async (memberId: string, date: Date, hours: number) => { // Cambiado a hours en lugar de status
    try {
      const existing = availability.find(
        (a) => a.teamMemberId === memberId && new Date(a.date).toDateString() === date.toDateString(),
      )

      if (existing) {
        const updated = await updateAvailability(existing.id, { hours })
        setAvailability((prev) => prev.map((a) => (a.id === existing.id ? updated : a)))
      } else {
        const created = await createAvailability({
          teamMemberId: memberId,
          date,
          hours,
        })
        setAvailability((prev) => [...prev, created])
      }
    } catch (error) {
      console.error("Error updating availability:", error)
    }
  }

  const handleRemoveMember = async (memberId: string) => {
    if (!selectedTeam) return

    try {
      await removeTeamMember(selectedTeam.id, memberId)
      
      // Actualizar el estado local
      setTeamMembers(prev => ({
        ...prev,
        [selectedTeam.id]: (prev[selectedTeam.id] || []).filter(m => m.id !== memberId)
      }))
      
      setSelectedTeam(prev =>
        prev
          ? {
              ...prev,
              members: prev.members?.filter((m) => m.id !== memberId),
            }
          : null,
      )
    } catch (error) {
      console.error("Error removing team member:", error)
    }
  }

  // Función para refrescar miembros de un equipo específico
  const refreshTeamMembers = async (teamId: string) => {
    try {
      const members = await getTeamMembers(teamId)
      setTeamMembers(prev => ({
        ...prev,
        [teamId]: members
      }))
      
      // Si este equipo está seleccionado, actualizarlo también
      if (selectedTeam && selectedTeam.id === teamId) {
        setSelectedTeam(prev => prev ? { ...prev, members } : null)
      }
    } catch (error) {
      console.error(`Error refreshing members for team ${teamId}:`, error)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="h-[calc(100vh-64px)]">
        {view === "dashboard" && (
          <TeamDashboard
            teams={teams.map(team => ({
              ...team,
              members: teamMembers[team.id] || [] // Incluir miembros en cada equipo
            }))}
            isLoading={isLoading}
            isAuthenticated={isAuthenticated}
            onSelectTeam={handleSelectTeam}
            onCreateTeam={() => {}}
            onShowLoginModal={() => setShowLoginModal(true)}
          />
        )}

        {view === "detail" && selectedTeam && (
          <TeamDetail
            team={selectedTeam}
            isLoading={isLoading}
            onBack={() => {
              setView("dashboard")
              setSelectedTeam(null)
            }}
            onAddMember={() => {}}
            onRemoveMember={handleRemoveMember}
            onUpdateMemberRole={() => {}}
          />
        )}

        {view === "availability" && selectedTeam && (
          <TeamAvailabilityCalendar
            team={selectedTeam}
            availability={availability}
            isLoading={isLoading}
            onUpdateAvailability={handleUpdateAvailability}
          />
        )}
      </main>

      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  )
}