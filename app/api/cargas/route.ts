import { NextResponse } from "next/server"

// Mock data
const timeEntries = [
  {
    id: "1",
    projectId: "1",
    startTime: new Date(new Date().setHours(9, 0, 0, 0)),
    endTime: new Date(new Date().setHours(11, 30, 0, 0)),
    description: "Website redesign",
    createdAt: new Date(),
  },
  {
    id: "2",
    projectId: "2",
    startTime: new Date(new Date().setHours(13, 0, 0, 0)),
    endTime: new Date(new Date().setHours(15, 45, 0, 0)),
    description: "Frontend development",
    createdAt: new Date(),
  },
  {
    id: "3",
    projectId: "3",
    startTime: new Date(new Date().setDate(new Date().getDate() - 1)),
    endTime: new Date(new Date().setDate(new Date().getDate() - 1)),
    description: "Client meeting",
    createdAt: new Date(new Date().setDate(new Date().getDate() - 1)),
  },
]

export async function GET(request: Request) {
  // Get query parameters
  const { searchParams } = new URL(request.url)
  const person = searchParams.get("person")
  const project = searchParams.get("project")
  const desde = searchParams.get("desde")

  // Filter entries based on query parameters
  let filteredEntries = [...timeEntries]

  if (project) {
    filteredEntries = filteredEntries.filter((entry) => entry.projectId === project)
  }

  if (desde) {
    const fromDate = new Date(desde)
    filteredEntries = filteredEntries.filter((entry) => entry.startTime >= fromDate)
  }

  // In a real app, you would also filter by person if that param exists

  return NextResponse.json(filteredEntries)
}
