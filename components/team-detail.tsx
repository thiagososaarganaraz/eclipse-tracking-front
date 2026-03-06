"use client"
import { ChevronLeft, Users, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { Team } from "@/types"

interface TeamDetailProps {
  team: Team
  isLoading: boolean
  onBack: () => void
  onAddMember: () => void
  onRemoveMember: (memberId: string) => void
  onUpdateMemberRole: (memberId: string, role: string) => void
}

const roleColors = {
  admin: "bg-red-100 text-red-800",
  manager: "bg-blue-100 text-blue-800",
  collaborator: "bg-green-100 text-green-800",
  viewer: "bg-gray-100 text-gray-800",
}

export function TeamDetail({
  team,
  isLoading,
  onBack,
  onAddMember,
  onRemoveMember,
  onUpdateMemberRole,
}: TeamDetailProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-4 p-6 border-b border-gray-200">
        <button onClick={onBack} className="p-1 hover:bg-gray-100 rounded-md transition">
          <ChevronLeft className="h-6 w-6 text-gray-600" />
        </button>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-gray-900">{team.name}</h2>
          {team.description && <p className="text-sm text-gray-600 mt-1">{team.description}</p>}
        </div>
        <Button onClick={onAddMember} className="gap-2 bg-accent hover:bg-accent/90">
          <Plus className="h-4 w-4" />
          Add Member
        </Button>
      </div>

      {/* Members List */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Team Members</h3>

          {isLoading ? (
            <p className="text-gray-500">Loading members...</p>
          ) : !team.members || team.members.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4 py-12">
              <Users className="h-12 w-12 text-gray-300" />
              <p className="text-gray-500">No team members yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {team.members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="h-10 w-10 rounded-full bg-accent text-white flex items-center justify-center font-semibold">
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{member.name}</p>
                      <p className="text-sm text-gray-600">{member.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Badge className={`${roleColors[member.role as keyof typeof roleColors]} cursor-pointer`}>
                      {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                    </Badge>
                    <button
                      onClick={() => onRemoveMember(member.id)}
                      className="p-1 hover:bg-red-100 rounded-md transition text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
