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

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const invoice = mockInvoices.find((i) => i.id === params.id)

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 })
    }

    return NextResponse.json(invoice)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch invoice" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const index = mockInvoices.findIndex((i) => i.id === params.id)

    if (index === -1) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 })
    }

    mockInvoices[index] = { ...mockInvoices[index], ...body }
    return NextResponse.json(mockInvoices[index])
  } catch (error) {
    return NextResponse.json({ error: "Failed to update invoice" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const index = mockInvoices.findIndex((i) => i.id === params.id)

    if (index === -1) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 })
    }

    mockInvoices.splice(index, 1)
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete invoice" }, { status: 500 })
  }
}
