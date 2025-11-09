import { NextResponse } from "next/server"
import type { Invoice } from "@/types"

// Mock invoices data
const mockInvoices: Invoice[] = [
  {
    id: "invoice-1",
    teamId: "team-1",
    invoiceNumber: "INV-2024-001",
    clientName: "Acme Corporation",
    clientEmail: "billing@acme.com",
    amount: 2500,
    tax: 375,
    total: 2875,
    description: "Web Development Services - November 2024",
    issueDate: new Date(2024, 10, 5),
    dueDate: new Date(2024, 10, 20),
    paidDate: new Date(2024, 10, 18),
    status: "paid",
    items: [
      {
        id: "item-1",
        description: "Frontend Development",
        quantity: 40,
        rate: 50,
        amount: 2000,
      },
      {
        id: "item-2",
        description: "UI Design",
        quantity: 10,
        rate: 50,
        amount: 500,
      },
    ],
    createdAt: new Date(2024, 10, 5),
  },
  {
    id: "invoice-2",
    teamId: "team-1",
    invoiceNumber: "INV-2024-002",
    clientName: "Tech Startup Inc",
    clientEmail: "hello@techstartup.com",
    amount: 3500,
    tax: 525,
    total: 4025,
    description: "API Development and Integration",
    issueDate: new Date(2024, 10, 10),
    dueDate: new Date(2024, 10, 25),
    status: "sent",
    items: [
      {
        id: "item-3",
        description: "API Development",
        quantity: 70,
        rate: 50,
        amount: 3500,
      },
    ],
    createdAt: new Date(2024, 10, 10),
  },
]

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const teamId = searchParams.get("teamId")

    let invoices = mockInvoices

    if (teamId) {
      invoices = invoices.filter((i) => i.teamId === teamId)
    }

    return NextResponse.json(invoices)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch invoices" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const newInvoice: Invoice = {
      id: `invoice-${Date.now()}`,
      teamId: body.teamId,
      invoiceNumber: body.invoiceNumber,
      clientName: body.clientName,
      clientEmail: body.clientEmail,
      amount: body.amount,
      tax: body.tax || 0,
      total: body.total || body.amount,
      description: body.description,
      issueDate: new Date(body.issueDate),
      dueDate: new Date(body.dueDate),
      status: "draft",
      items: body.items || [],
      createdAt: new Date(),
    }

    mockInvoices.push(newInvoice)
    return NextResponse.json(newInvoice, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create invoice" }, { status: 500 })
  }
}
