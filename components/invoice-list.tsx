"use client"
import { Plus, Edit2, Trash2, FileText, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Invoice } from "@/types"
import { format } from "date-fns"

interface InvoiceListProps {
  invoices: Invoice[]
  isLoading: boolean
  onAddInvoice: () => void
  onViewInvoice: (invoice: Invoice) => void
  onEditInvoice: (invoice: Invoice) => void
  onDeleteInvoice: (id: string) => void
}

const statusConfig = {
  draft: { bg: "bg-gray-100", text: "text-gray-800" },
  sent: { bg: "bg-blue-100", text: "text-blue-800" },
  paid: { bg: "bg-green-100", text: "text-green-800" },
  overdue: { bg: "bg-red-100", text: "text-red-800" },
}

export function InvoiceList({
  invoices,
  isLoading,
  onAddInvoice,
  onViewInvoice,
  onEditInvoice,
  onDeleteInvoice,
}: InvoiceListProps) {
  return (
    <div className="flex flex-col h-full p-6 gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Invoices</h1>
          <p className="text-gray-600 mt-1">Manage and track all invoices</p>
        </div>
        <Button onClick={onAddInvoice} className="gap-2 bg-accent hover:bg-accent/90">
          <Plus className="h-4 w-4" />
          New Invoice
        </Button>
      </div>

      {/* Invoices Table */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading invoices...</p>
          </div>
        ) : invoices.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 py-12">
            <FileText className="h-12 w-12 text-gray-300" />
            <p className="text-gray-500">No invoices yet. Create one to get started.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {invoices.map((invoice) => (
              <Card key={invoice.id} className="p-4 hover:shadow-md transition">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="font-semibold text-gray-900">{invoice.invoiceNumber}</p>
                        <p className="text-sm text-gray-600">{invoice.clientName}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-8 flex-1 justify-end">
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">${invoice.total.toLocaleString()}</p>
                      <p className="text-xs text-gray-600">Due: {format(new Date(invoice.dueDate), "MMM dd, yyyy")}</p>
                    </div>

                    <Badge
                      className={`${statusConfig[invoice.status as keyof typeof statusConfig].bg} ${statusConfig[invoice.status as keyof typeof statusConfig].text}`}
                    >
                      {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                    </Badge>

                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" onClick={() => onViewInvoice(invoice)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => onEditInvoice(invoice)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => onDeleteInvoice(invoice.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
