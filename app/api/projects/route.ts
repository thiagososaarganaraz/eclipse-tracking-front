import { NextResponse } from "next/server"

// Mock data
const projects = [
  { id: "1", name: "Design", color: "#cf2e2e" },
  { id: "2", name: "Development", color: "#3e8fb0" },
  { id: "3", name: "Meetings", color: "#6b5b95" },
  { id: "4", name: "Research", color: "#88b04b" },
]

export async function GET() {
  return NextResponse.json(projects)
}
