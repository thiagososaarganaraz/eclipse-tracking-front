import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    // This is a mock implementation
    // In a real app, you would validate credentials against your backend

    if (!email || !password) {
      return NextResponse.json({ message: "Email and password are required" }, { status: 400 })
    }

    // For demo purposes, accept any valid-looking email/password
    if (email.includes("@") && password.length >= 6) {
      // Return a mock user
      return NextResponse.json({
        id: "1",
        name: email.split("@")[0],
        email,
        avatar: null,
      })
    }

    // Simulate authentication failure
    return NextResponse.json({ message: "Invalid email or password" }, { status: 401 })
  } catch (error) {
    return NextResponse.json({ message: "An error occurred during login" }, { status: 500 })
  }
}
