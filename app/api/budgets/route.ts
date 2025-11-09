import { NextResponse } from "next/server"
import type { Budget } from "@/types"

// Mock budgets data
const mockBudgets: Budget[] = [
  {
    id: "budget-1",
    teamId: "team-1",
    projectId: "project-1",
    name: "Frontend Development",
    amount: 5000,
    spent: 4200,
    period: "monthly",
    startDate: new Date(2024, 10, 1),
    endDate: new Date(2024, 10, 30),
    status: "warning",
    alertThreshold: 80,
    createdAt: new Date(2024, 10, 1),
  },
  {
    id: "budget-2",
    teamId: "team-1",
    projectId: "project-2",
    name: "Backend Development",
    amount: 7000,
    spent: 3500,
    period: "monthly",
    startDate: new Date(2024, 10, 1),
    endDate: new Date(2024, 10, 30),
    status: "on-track",
    alertThreshold: 80,
    createdAt: new Date(2024, 10, 1),
  },
]

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const teamId = searchParams.get("teamId")

    let budgets = mockBudgets

    if (teamId) {
      budgets = budgets.filter((b) => b.teamId === teamId)
    }

    return NextResponse.json(budgets)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch budgets" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const newBudget: Budget = {
      id: `budget-${Date.now()}`,
      teamId: body.teamId,
      projectId: body.projectId,
      name: body.name,
      amount: body.amount,
      spent: body.spent || 0,
      period: body.period,
      startDate: new Date(body.startDate),
      endDate: new Date(body.endDate),
      status: "on-track",
      alertThreshold: body.alertThreshold || 80,
      createdAt: new Date(),
    }

    mockBudgets.push(newBudget)
    return NextResponse.json(newBudget, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create budget" }, { status: 500 })
  }
}
