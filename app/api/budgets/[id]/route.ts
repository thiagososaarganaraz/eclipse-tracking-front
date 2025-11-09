import { NextResponse } from "next/server"
import type { Budget } from "@/types"

// Mock budgets data (same as in route.ts for simplicity)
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

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const budget = mockBudgets.find((b) => b.id === params.id)

    if (!budget) {
      return NextResponse.json({ error: "Budget not found" }, { status: 404 })
    }

    return NextResponse.json(budget)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch budget" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const index = mockBudgets.findIndex((b) => b.id === params.id)

    if (index === -1) {
      return NextResponse.json({ error: "Budget not found" }, { status: 404 })
    }

    mockBudgets[index] = { ...mockBudgets[index], ...body }
    return NextResponse.json(mockBudgets[index])
  } catch (error) {
    return NextResponse.json({ error: "Failed to update budget" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const index = mockBudgets.findIndex((b) => b.id === params.id)

    if (index === -1) {
      return NextResponse.json({ error: "Budget not found" }, { status: 404 })
    }

    mockBudgets.splice(index, 1)
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete budget" }, { status: 500 })
  }
}
