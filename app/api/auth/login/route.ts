// app/api/auth/login/route.ts
import { NextResponse } from 'next/server'

// Datos de usuarios demo (en producción usarías una base de datos)
const demoUsers = [
  {
    id: "1",
    email: "demo@example.com",
    password: "password123", // En producción esto estaría hasheado
    name: "Demo User",
    avatar: "/placeholder.svg?height=40&width=40"
  },
  {
    id: "2", 
    email: "test@example.com",
    password: "test123",
    name: "Test User",
    avatar: "/placeholder.svg?height=40&width=40"
  }
]

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    // Validar que vengan email y password
    if (!email || !password) {
      return NextResponse.json(
        { message: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Buscar usuario
    const user = demoUsers.find(u => u.email === email && u.password === password)

    if (!user) {
      return NextResponse.json(
        { message: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Devolver usuario sin el password
    const { password: _, ...userWithoutPassword } = user
    return NextResponse.json(userWithoutPassword)

  } catch (error) {
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}