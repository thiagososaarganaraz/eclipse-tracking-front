import { NextResponse } from "next/server"
import type { BillingMetrics } from "@/types"

export async function GET(request: Request, { params }: { params: { teamId: string } }) {
  try {
    // Mock billing metrics data
    const metrics: BillingMetrics = {
      totalRevenue: 6375,
      totalExpenses: 7700,
      netProfit: -1325,
      invoicesPending: 1,
      invoicesOverdue: 0,
      budgetsExceeded: 0,
    }

    return NextResponse.json(metrics)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch billing metrics" }, { status: 500 })
  }
}
