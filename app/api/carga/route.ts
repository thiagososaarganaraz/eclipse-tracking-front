import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const entry = await request.json()

    // Validate required fields
    if (!entry.projectId || !entry.startTime || !entry.endTime) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 })
    }

    // In a real app, you would save this to your database
    // For demo purposes, we'll just return the entry with an ID
    const newEntry = {
      ...entry,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date(),
    }

    return NextResponse.json(newEntry)
  } catch (error) {
    return NextResponse.json({ message: "An error occurred while creating the time entry" }, { status: 500 })
  }
}
