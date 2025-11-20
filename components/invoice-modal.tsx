"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { Invoice, Project } from "@/types"
import { Trash2, Plus } from "lucide-react"

interface InvoiceModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (invoice: Omit<Invoice, "id" | "createdAt">) => Promise<void>
  invoice?: Invoice
  projects: Project[]
  isLoading?: boolean
}

interface InvoiceItem {
  id: string
  description: string
  quantity: number
  rate: number
  amount: number
}

export function InvoiceModal({
  isOpen,
  onClose,
  onSave,
  invoice,
  projects,
  isLoading = false,
}: InvoiceModalProps) {
  const [formData, setFormData] = useState({
    invoiceNumber: invoice?.invoiceNumber || `INV-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}`,
    clientName: invoice?.clientName || "",
    clientEmail: invoice?.clientEmail || "",
    description: invoice?.description || "",
    issueDate: invoice ? new Date(invoice.issueDate).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
    dueDate: invoice ? new Date(invoice.dueDate).toISOString().split("T")[0] : new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split("T")[0],
    taxRate: 0,
  })

  const [items, setItems] = useState<InvoiceItem[]>(
    invoice?.items || [{ id: "1", description: "", quantity: 1, rate: 0, amount: 0 }]
  )
  const [error, setError] = useState<string | null>(null)

  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + item.amount, 0)
    const tax = subtotal * (formData.taxRate / 100)
    const total = subtotal + tax

    return { subtotal, tax, total }
  }

  const handleAddItem = () => {
    setItems([
      ...items,
      {
        id: Date.now().toString(),
        description: "",
        quantity: 1,
        rate: 0,
        amount: 0,
      },
    ])
  }

  const handleRemoveItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id))
  }

  const handleItemChange = (id: string, field: string, value: any) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          const updated = { ...item, [field]: value }
          if (field === "quantity" || field === "rate") {
            updated.amount = updated.quantity * updated.rate
          }
          return updated
        }
        return item
      })
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!formData.clientName || !formData.clientEmail) {
      setError("Por favor completa los datos del cliente")
      return
    }

    if (items.length === 0 || items.some((item) => !item.description || item.amount === 0)) {
      setError("Por favor completa todos los items de la factura")
      return
    }

    try {
      const { subtotal, tax, total } = calculateTotals()

      await onSave({
        teamId: "",
        invoiceNumber: formData.invoiceNumber,
        clientName: formData.clientName,
        clientEmail: formData.clientEmail,
        amount: subtotal,
        tax: tax,
        total: total,
        description: formData.description,
        issueDate: new Date(formData.issueDate),
        dueDate: new Date(formData.dueDate),
        status: "draft",
        items: items.map((item) => ({
          id: item.id,
          description: item.description,
          quantity: item.quantity,
          rate: item.rate,
          amount: item.amount,
        })),
      })

      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar la factura")
    }
  }

  const { subtotal, tax, total } = calculateTotals()
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-gray-900">
            {invoice ? "Editar Factura" : "Nueva Factura"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Invoice Number */}
          <div>
            <Label className="block text-sm font-medium text-gray-900 mb-2">
              Número de Factura
            </Label>
            <Input
              type="text"
              value={formData.invoiceNumber}
              onChange={(e) =>
                setFormData({ ...formData, invoiceNumber: e.target.value })
              }
              disabled
              className="w-full bg-gray-50"
            />
          </div>

          {/* Client Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="block text-sm font-medium text-gray-900 mb-2">
                Nombre del Cliente
              </Label>
              <Input
                type="text"
                value={formData.clientName}
                onChange={(e) =>
                  setFormData({ ...formData, clientName: e.target.value })
                }
                placeholder="Nombre del cliente"
              />
            </div>
            <div>
              <Label className="block text-sm font-medium text-gray-900 mb-2">
                Email del Cliente
              </Label>
              <Input
                type="email"
                value={formData.clientEmail}
                onChange={(e) =>
                  setFormData({ ...formData, clientEmail: e.target.value })
                }
                placeholder="email@cliente.com"
              />
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="block text-sm font-medium text-gray-900 mb-2">
                Fecha de Emisión
              </Label>
              <Input
                type="date"
                value={formData.issueDate}
                onChange={(e) =>
                  setFormData({ ...formData, issueDate: e.target.value })
                }
              />
            </div>
            <div>
              <Label className="block text-sm font-medium text-gray-900 mb-2">
                Fecha de Vencimiento
              </Label>
              <Input
                type="date"
                value={formData.dueDate}
                onChange={(e) =>
                  setFormData({ ...formData, dueDate: e.target.value })
                }
              />
            </div>
          </div>

          {/* Items */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <Label className="block text-sm font-medium text-gray-900">
                Items de Factura
              </Label>
              <Button
                type="button"
                onClick={handleAddItem}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Agregar Item
              </Button>
            </div>

            <div className="space-y-3 mb-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3 items-end">
                  <div className="flex-1">
                    <Input
                      type="text"
                      value={item.description}
                      onChange={(e) =>
                        handleItemChange(item.id, "description", e.target.value)
                      }
                      placeholder="Descripción"
                    />
                  </div>
                  <div className="w-20">
                    <Input
                      type="number"
                      value={item.quantity}
                      onChange={(e) =>
                        handleItemChange(item.id, "quantity", parseFloat(e.target.value))
                      }
                      placeholder="Qty"
                    />
                  </div>
                  <div className="w-24">
                    <Input
                      type="number"
                      value={item.rate}
                      onChange={(e) =>
                        handleItemChange(item.id, "rate", parseFloat(e.target.value))
                      }
                      placeholder="Precio"
                    />
                  </div>
                  <div className="w-28 text-right">
                    <span className="text-sm font-medium text-gray-900">
                      ${item.amount.toFixed(2)}
                    </span>
                  </div>
                  <Button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-900 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Tax Rate */}
            <div className="w-40">
              <Label className="block text-sm font-medium text-gray-900 mb-2">
                Tasa de Impuesto (%)
              </Label>
              <Input
                type="number"
                value={formData.taxRate}
                onChange={(e) =>
                  setFormData({ ...formData, taxRate: parseFloat(e.target.value) })
                }
              />
            </div>
          </div>

          {/* Totals */}
          <div className="bg-gray-50 p-4 rounded-lg space-y-2">
            <div className="flex justify-between items-center text-gray-900">
              <span className="font-medium">Subtotal:</span>
              <span className="font-semibold">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-gray-900">
              <span className="font-medium">Impuestos:</span>
              <span className="font-semibold">${tax.toFixed(2)}</span>
            </div>
            <div className="border-t border-gray-200 pt-2 flex justify-between items-center text-gray-900">
              <span className="font-bold">Total:</span>
              <span className="font-bold text-lg text-blue-600">${total.toFixed(2)}</span>
            </div>
          </div>

          {/* Description */}
          <div>
            <Label className="block text-sm font-medium text-gray-900 mb-2">
              Notas / Descripción
            </Label>
            <Textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Notas adicionales para la factura..."
              rows={3}
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              disabled={isLoading}
            >
              {isLoading ? "Guardando..." : "Guardar Factura"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}