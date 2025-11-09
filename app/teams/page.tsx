"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { TeamDashboard } from "@/components/team-dashboard"
import { TeamDetail } from "@/components/team-detail"
import { TeamAvailabilityCalendar } from "@/components/team-availability-calendar"
import { LoginModal } from "@/components/login-modal"
import { useAuth } from "@/lib/auth"
import { getTeams, removeTeamMember, getAvailability, createAvailability, updateAvailability } from "@/lib/api"
import type { Team, Availability } from "@/types"

export default function TeamsPage() {
  const { isAuthenticated, user } = useAuth()
  const [view, setView] = useState<"dashboard" | "detail" | "availability">("dashboard")
  const [teams, setTeams] = useState<Team[]>([])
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
      // Fetch availability for all team members in the team
      const team = teams.find((t) => t.id === teamId)
      if (team) {
        const memberIds = team.members.map((m) => m.id)
        const data = await Promise.all(
          memberIds.map((memberId) =>
            getAvailability({
              teamMemberId: memberId,
            }),
          ),
        )
        setAvailability(data.flat())
      }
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
    setSelectedTeam(team)
    setView("detail")
  }

  const handleViewAvailability = () => {
    if (selectedTeam) {
      fetchAvailability(selectedTeam.id)
      setView("availability")
    }
  }

  const handleUpdateAvailability = async (memberId: string, date: Date, status: string) => {
    try {
      const existing = availability.find(
        (a) => a.teamMemberId === memberId && new Date(a.date).toDateString() === date.toDateString(),
      )

      if (existing) {
        const updated = await updateAvailability(existing.id, { status })
        setAvailability((prev) => prev.map((a) => (a.id === existing.id ? updated : a)))
      } else {
        const created = await createAvailability({
          teamMemberId: memberId,
          date,
          status,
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
      setSelectedTeam((prev) =>
        prev
          ? {
              ...prev,
              members: prev.members.filter((m) => m.id !== memberId),
            }
          : null,
      )
    } catch (error) {
      console.error("Error removing team member:", error)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="h-[calc(100vh-64px)]">
        {view === "dashboard" && (
          <TeamDashboard
            teams={teams}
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
