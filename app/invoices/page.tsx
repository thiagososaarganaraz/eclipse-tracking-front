"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { LoginModal } from "@/components/login-modal"
import { AIIndicator } from "@/components/ai-indicator"
import { InvoiceModal } from "@/components/invoice-modal"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth"
import { getBillingMetrics, getProjects } from "@/lib/api"
import type { Invoice, Project } from "@/types"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { Plus, Download, Eye, Trash2, CheckCircle } from "lucide-react"

export default function InvoicesPage() {
  const { isAuthenticated, user } = useAuth()
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [showInvoiceModal, setShowInvoiceModal] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  // Filters
  const [statusFilter, setStatusFilter] = useState<"all" | "draft" | "sent" | "paid" | "overdue">("all")
  const [searchQuery, setSearchQuery] = useState("")

  // Statistics
  const [statistics, setStatistics] = useState({
    totalInvoices: 0,
    totalRevenue: 0,
    pendingAmount: 0,
    overdueAmount: 0,
  })

  // Fetch data
  const fetchData = async () => {
    if (!isAuthenticated || !user?.id) return

    setIsLoading(true)
    try {
      const [metricsData, projectsData] = await Promise.all([
        getBillingMetrics(user.id),
        getProjects(),
      ])

      // Mock invoices data
      const mockInvoices: Invoice[] = [
        {
          id: "1",
          teamId: "1",
          invoiceNumber: "INV-20241115",
          clientName: "Tech Solutions Inc",
          clientEmail: "info@techsolutions.com",
          amount: 1500,
          tax: 150,
          total: 1650,
          description: "Desarrollo de aplicación web",
          issueDate: new Date("2024-11-15"),
          dueDate: new Date("2024-12-15"),
          paidDate: undefined,
          status: "sent",
          items: [
            {
              id: "1",
              description: "Desarrollo Frontend",
              quantity: 40,
              rate: 25,
              amount: 1000,
            },
            {
              id: "2",
              description: "Testing y QA",
              quantity: 10,
              rate: 50,
              amount: 500,
            },
          ],
          createdAt: new Date("2024-11-15"),
        },
        {
          id: "2",
          teamId: "1",
          invoiceNumber: "INV-20241110",
          clientName: "Marketing Pro",
          clientEmail: "billing@marketingpro.com",
          amount: 2000,
          tax: 200,
          total: 2200,
          description: "Consultoría de marketing digital",
          issueDate: new Date("2024-11-10"),
          dueDate: new Date("2024-12-10"),
          paidDate: new Date("2024-11-18"),
          status: "paid",
          items: [
            {
              id: "1",
              description: "Consultoría",
              quantity: 20,
              rate: 100,
              amount: 2000,
            },
          ],
          createdAt: new Date("2024-11-10"),
        },
      ]

      setInvoices(mockInvoices)
      setProjects(projectsData)

      // Calculate statistics
      const totalRevenue = mockInvoices.reduce((sum, inv) => sum + inv.total, 0)
      const pendingAmount = mockInvoices
        .filter((inv) => inv.status === "sent" || inv.status === "draft")
        .reduce((sum, inv) => sum + inv.total, 0)
      const overdueAmount = mockInvoices
        .filter((inv) => inv.status === "overdue")
        .reduce((sum, inv) => sum + inv.total, 0)

      setStatistics({
        totalInvoices: mockInvoices.length,
        totalRevenue,
        pendingAmount,
        overdueAmount,
      })
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      fetchData()
    }
  }, [isAuthenticated, user?.id])

  // Filter invoices
  const filteredInvoices = invoices.filter((invoice) => {
    const matchesStatus = statusFilter === "all" || invoice.status === statusFilter
    const matchesSearch =
      invoice.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesStatus && matchesSearch
  })

  // Handle save invoice
  const handleSaveInvoice = async (invoiceData: Omit<Invoice, "id" | "createdAt">) => {
    setIsSaving(true)
    try {
      if (selectedInvoice) {
        // Update
        setInvoices((prev) =>
          prev.map((inv) =>
            inv.id === selectedInvoice.id ? { ...selectedInvoice, ...invoiceData } : inv
          )
        )
      } else {
        // Create
        const newInvoice: Invoice = {
          ...invoiceData,
          id: Date.now().toString(),
          createdAt: new Date(),
        }
        setInvoices((prev) => [newInvoice, ...prev])
      }
      setShowInvoiceModal(false)
      setSelectedInvoice(null)
    } catch (error) {
      console.error("Error saving invoice:", error)
    } finally {
      setIsSaving(false)
    }
  }

  // Handle delete invoice
  const handleDeleteInvoice = (id: string) => {
    if (confirm("¿Estás seguro de que deseas eliminar esta factura?")) {
      setInvoices((prev) => prev.filter((inv) => inv.id !== id))
    }
  }

  // Handle mark as paid
  const handleMarkAsPaid = (id: string) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === id
          ? { ...inv, status: "paid", paidDate: new Date() }
          : inv
      )
    )
  }

  // Get status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "draft":
        return <Badge className="bg-gray-100 text-gray-800">Borrador</Badge>
      case "sent":
        return <Badge className="bg-blue-100 text-blue-800">Enviado</Badge>
      case "paid":
        return <Badge className="bg-green-100 text-green-800">Pagado</Badge>
      case "overdue":
        return <Badge className="bg-red-100 text-red-800">Vencido</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Acceso requerido</h2>
            <p className="text-gray-600 mb-6">Por favor inicia sesión para ver las facturas.</p>
            <button
              onClick={() => setShowLoginModal(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Iniciar Sesión
            </button>
          </div>
        </div>
        <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Facturas</h1>
            <p className="text-gray-600 mt-2">Gestiona y visualiza todas tus facturas</p>
          </div>
          <Button
            onClick={() => {
              setSelectedInvoice(null)
              setShowInvoiceModal(true)
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Nueva Factura
          </Button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-600 mb-2">Total de Facturas</p>
            <p className="text-3xl font-bold text-gray-900">{statistics.totalInvoices}</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-600 mb-2">Ingresos Totales</p>
            <p className="text-3xl font-bold text-green-600">
              ${statistics.totalRevenue.toFixed(2)}
            </p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-600 mb-2">Pendiente de Pago</p>
            <p className="text-3xl font-bold text-orange-600">
              ${statistics.pendingAmount.toFixed(2)}
            </p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-600 mb-2">Vencidas</p>
            <p className="text-3xl font-bold text-red-600">
              ${statistics.overdueAmount.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estado
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Todos</option>
                <option value="draft">Borrador</option>
                <option value="sent">Enviado</option>
                <option value="paid">Pagado</option>
                <option value="overdue">Vencido</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Buscar
              </label>
              <input
                type="text"
                placeholder="Buscar por cliente o número..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Invoices Table */}
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredInvoices.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <div className="text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay facturas</h3>
            <p className="text-gray-600">Crea tu primera factura para comenzar.</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Número
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Fecha
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Total
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredInvoices.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900">
                          {invoice.invoiceNumber}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {invoice.clientName}
                          </div>
                          <div className="text-xs text-gray-600">{invoice.clientEmail}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {format(new Date(invoice.issueDate), "dd MMM yyyy", { locale: es })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-semibold text-gray-900">
                          ${invoice.total.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(invoice.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedInvoice(invoice)
                              setShowInvoiceModal(true)
                            }}
                            className="text-blue-600 hover:text-blue-900 hover:bg-blue-50"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {invoice.status !== "paid" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleMarkAsPaid(invoice.id)}
                              className="text-green-600 hover:text-green-900 hover:bg-green-50"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteInvoice(invoice.id)}
                            className="text-red-600 hover:text-red-900 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Invoice Modal */}
      <InvoiceModal
        isOpen={showInvoiceModal}
        onClose={() => {
          setShowInvoiceModal(false)
          setSelectedInvoice(null)
        }}
        onSave={handleSaveInvoice}
        invoice={selectedInvoice || undefined}
        projects={projects}
        isLoading={isSaving}
      />

      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
      <AIIndicator context="invoices" position="top-right" variant="badge" />
    </div>
  )
}
