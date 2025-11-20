import { NextResponse } from "next/server"
import type { Team } from "@/types"

// Mock teams data
const mockTeams: Team[] = [
  {
    id: "team-1",
    name: "Development Team",
    description: "Core development team for main projects",
    members: [
      {
        id: "member-1",
        teamId: "team-1",
        userId: "user-1",
        name: "John Doe",
        email: "john@example.com",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=John",
        role: "admin",
        joinedAt: new Date(2024, 9, 1),
      },
      {
        id: "member-2",
        teamId: "team-1",
        userId: "user-2",
        name: "Jane Smith",
        email: "jane@example.com",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jane",
        role: "manager",
        joinedAt: new Date(2024, 9, 5),
      },
    ],
    createdAt: new Date(2024, 9, 1),
    createdBy: "user-1",
  },
]

export async function GET(request: Request) {
  try {
    return NextResponse.json(mockTeams)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch teams" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const newTeam: Team = {
      id: `team-${Date.now()}`,
      name: body.name,
      description: body.description,
      members: body.members || [],
      createdAt: new Date(),
      createdBy: body.createdBy,
    }

    mockTeams.push(newTeam)
    return NextResponse.json(newTeam, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create team" }, { status: 500 })
  }
}
