"use client"
import { Users, Plus, MoreVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Team, TeamMember } from "@/types"

interface TeamDashboardProps {
  teams: Team[]
  isLoading: boolean
  isAuthenticated: boolean
  onSelectTeam: (team: Team) => void
  onCreateTeam: () => void
  onShowLoginModal: () => void
}

export function TeamDashboard({
  teams,
  isLoading,
  isAuthenticated,
  onSelectTeam,
  onCreateTeam,
  onShowLoginModal,
}: TeamDashboardProps) {
  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-6">
        <Users className="h-12 w-12 text-gray-400" />
        <p className="text-gray-600">Sign in to manage your teams</p>
        <Button onClick={onShowLoginModal}>Sign In</Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full p-6 gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Teams</h1>
          <p className="text-gray-600 mt-1">Manage your teams and team members</p>
        </div>
        <Button onClick={onCreateTeam} className="gap-2 bg-accent hover:bg-accent/90">
          <Plus className="h-4 w-4" />
          New Team
        </Button>
      </div>

      {/* Teams Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="col-span-full flex items-center justify-center">
            <p className="text-gray-500">Loading teams...</p>
          </div>
        ) : teams.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center gap-4 py-12">
            <Users className="h-12 w-12 text-gray-300" />
            <p className="text-gray-500">No teams yet. Create one to get started.</p>
          </div>
        ) : (
          teams.map((team) => {
            const members = team.members ?? [];

            return (
              <div
                key={team.id}
                onClick={() => onSelectTeam(team)}
                className="toggl-card hover:shadow-md cursor-pointer group p-4"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg text-gray-900 group-hover:text-accent transition">
                      {team.name}
                    </h3>
                    {team.description && <p className="text-sm text-gray-600 mt-1 line-clamp-2">{team.description}</p>}
                  </div>
                  <button className="p-1 hover:bg-gray-100 rounded-md group-hover:opacity-100 transition">
                    <MoreVertical className="h-4 w-4 text-gray-500" />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">{members.length} members</span>
                  </div>
                  <div className="flex -space-x-2">
                    {members.slice(0, 3).map((member) => (
                      <div
                        key={member.id}
                        className="h-6 w-6 rounded-full bg-accent text-white text-xs flex items-center justify-center font-semibold border border-white"
                        title={member.name}
                      >
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                    ))}
                    {members.length > 3 && (
                      <div className="h-6 w-6 rounded-full bg-gray-300 text-gray-700 text-xs flex items-center justify-center font-semibold border border-white">
                        +{members.length - 3}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}