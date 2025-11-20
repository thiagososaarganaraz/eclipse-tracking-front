"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { LoginModal } from "@/components/login-modal"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth"
import { getTeams, getProjects } from "@/lib/api"
import type { Team, Project } from "@/types"
import { Settings, Building, Palette, DollarSign, Zap, Download, Trash2, Plus } from "lucide-react"

export default function SettingsPage() {
  const { isAuthenticated, user } = useAuth()
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [activeTab, setActiveTab] = useState<"organization" | "teams" | "projects" | "billing" | "integrations" | "backup">("organization")
  const [teams, setTeams] = useState<Team[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  // Organization settings
  const [orgSettings, setOrgSettings] = useState({
    organizationName: "Mi Empresa",
    email: "info@miempresa.com",
    website: "https://miempresa.com",
    address: "Calle Principal 123",
    city: "Ciudad",
    country: "País",
    phone: "+1 234 567 8900",
  })

  // Billing settings
  const [billingSettings, setBillingSettings] = useState({
    currency: "USD",
    defaultRate: 75,
    taxRate: 10,
    invoicePrefix: "INV-",
    invoiceDueDate: 30,
  })

  // Load data
  useEffect(() => {
    if (!isAuthenticated || !user?.id) return

    const loadData = async () => {
      setIsLoading(true)
      try {
        const [teamsData, projectsData] = await Promise.all([
          getTeams(),
          getProjects(),
        ])
        setTeams(teamsData)
        setProjects(projectsData)
      } catch (error) {
        console.error("Error loading data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [isAuthenticated, user?.id])

  // Handle save settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setIsSaving(true)

    try {
      // TODO: Implement actual API call
      await new Promise((resolve) => setTimeout(resolve, 1000))
      setMessage({ type: "success", text: "Configuración guardada correctamente" })
    } catch (error) {
      setMessage({ type: "error", text: "Error al guardar la configuración" })
    } finally {
      setIsSaving(false)
    }
  }

  // Handle export data
  const handleExportData = () => {
    const data = {
      teams,
      projects,
      organization: orgSettings,
      exportDate: new Date().toISOString(),
    }
    const json = JSON.stringify(data, null, 2)
    const blob = new Blob([json], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `eclipse-tracking-export-${new Date().toISOString().split("T")[0]}.json`
    a.click()
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Acceso requerido</h2>
            <p className="text-gray-600 mb-6">Por favor inicia sesión para acceder a la configuración.</p>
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Configuración</h1>
          <p className="text-gray-600 mt-2">Gestiona la configuración de tu organización y aplicación</p>
        </div>

        {/* Message Alert */}
        {message && (
          <div
            className={`p-4 rounded-lg mb-6 ${
              message.type === "success"
                ? "bg-green-50 border border-green-200 text-green-800"
                : "bg-red-50 border border-red-200 text-red-800"
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg border border-gray-200 p-4 sticky top-6">
              <nav className="space-y-2">
                {[
                  { id: "organization", label: "Organización", icon: Building },
                  { id: "teams", label: "Equipos", icon: Settings },
                  { id: "projects", label: "Proyectos", icon: Palette },
                  { id: "billing", label: "Facturación", icon: DollarSign },
                  { id: "integrations", label: "Integraciones", icon: Zap },
                  { id: "backup", label: "Backup y Exportación", icon: Download },
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id as any)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                      activeTab === id
                        ? "bg-blue-100 text-blue-900"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    <span className="font-medium text-sm">{label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Organization Tab */}
            {activeTab === "organization" && (
              <div className="bg-white rounded-lg border border-gray-200 p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Configuración de Organización</h2>

                <form onSubmit={handleSaveSettings} className="space-y-6">
                  <div>
                    <Label className="block text-sm font-medium text-gray-700 mb-2">
                      Nombre de la Organización
                    </Label>
                    <Input
                      type="text"
                      value={orgSettings.organizationName}
                      onChange={(e) =>
                        setOrgSettings({ ...orgSettings, organizationName: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">Email</Label>
                      <Input
                        type="email"
                        value={orgSettings.email}
                        onChange={(e) =>
                          setOrgSettings({ ...orgSettings, email: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">Teléfono</Label>
                      <Input
                        type="tel"
                        value={orgSettings.phone}
                        onChange={(e) =>
                          setOrgSettings({ ...orgSettings, phone: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="block text-sm font-medium text-gray-700 mb-2">Sitio Web</Label>
                    <Input
                      type="url"
                      value={orgSettings.website}
                      onChange={(e) =>
                        setOrgSettings({ ...orgSettings, website: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <Label className="block text-sm font-medium text-gray-700 mb-2">Dirección</Label>
                    <Input
                      type="text"
                      value={orgSettings.address}
                      onChange={(e) =>
                        setOrgSettings({ ...orgSettings, address: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">Ciudad</Label>
                      <Input
                        type="text"
                        value={orgSettings.city}
                        onChange={(e) =>
                          setOrgSettings({ ...orgSettings, city: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">País</Label>
                      <Input
                        type="text"
                        value={orgSettings.country}
                        onChange={(e) =>
                          setOrgSettings({ ...orgSettings, country: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      type="submit"
                      disabled={isSaving}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold"
                    >
                      {isSaving ? "Guardando..." : "Guardar Cambios"}
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* Teams Tab */}
            {activeTab === "teams" && (
              <div className="bg-white rounded-lg border border-gray-200 p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Gestión de Equipos</h2>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    Nuevo Equipo
                  </Button>
                </div>

                {isLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : teams.length === 0 ? (
                  <div className="text-center py-8 text-gray-600">
                    <p>No hay equipos creados aún</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {teams.map((team) => (
                      <div key={team.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                        <div>
                          <h3 className="font-semibold text-gray-900">{team.name}</h3>
                          <p className="text-sm text-gray-600">{team.description || "Sin descripción"}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" className="text-blue-600 hover:text-blue-900">
                            Editar
                          </Button>
                          <Button variant="outline" size="sm" className="text-red-600 hover:text-red-900">
                            Eliminar
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Projects Tab */}
            {activeTab === "projects" && (
              <div className="bg-white rounded-lg border border-gray-200 p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Gestión de Proyectos</h2>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    Nuevo Proyecto
                  </Button>
                </div>

                {isLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : projects.length === 0 ? (
                  <div className="text-center py-8 text-gray-600">
                    <p>No hay proyectos creados aún</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {projects.map((project) => (
                      <div key={project.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-4 h-4 rounded"
                            style={{ backgroundColor: project.color || "#6b7280" }}
                          ></div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{project.name}</h3>
                            <Badge variant={project.billable ? "default" : "secondary"}>
                              {project.billable ? "Facturable" : "No facturable"}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" className="text-blue-600 hover:text-blue-900">
                            Editar
                          </Button>
                          <Button variant="outline" size="sm" className="text-red-600 hover:text-red-900">
                            Eliminar
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Billing Tab */}
            {activeTab === "billing" && (
              <div className="bg-white rounded-lg border border-gray-200 p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Configuración de Facturación</h2>

                <form onSubmit={handleSaveSettings} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">Moneda</Label>
                      <select
                        value={billingSettings.currency}
                        onChange={(e) =>
                          setBillingSettings({ ...billingSettings, currency: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="USD">USD - Dólar Estadounidense</option>
                        <option value="EUR">EUR - Euro</option>
                        <option value="GBP">GBP - Libra Esterlina</option>
                        <option value="ARS">ARS - Peso Argentino</option>
                      </select>
                    </div>
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">Tarifa Por Hora Por Defecto</Label>
                      <Input
                        type="number"
                        value={billingSettings.defaultRate}
                        onChange={(e) =>
                          setBillingSettings({ ...billingSettings, defaultRate: parseFloat(e.target.value) })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">Tasa de Impuesto (%)</Label>
                      <Input
                        type="number"
                        value={billingSettings.taxRate}
                        onChange={(e) =>
                          setBillingSettings({ ...billingSettings, taxRate: parseFloat(e.target.value) })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium text-gray-700 mb-2">Prefijo de Factura</Label>
                      <Input
                        type="text"
                        value={billingSettings.invoicePrefix}
                        onChange={(e) =>
                          setBillingSettings({ ...billingSettings, invoicePrefix: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="block text-sm font-medium text-gray-700 mb-2">Días para Vencer Factura</Label>
                    <Input
                      type="number"
                      value={billingSettings.invoiceDueDate}
                      onChange={(e) =>
                        setBillingSettings({ ...billingSettings, invoiceDueDate: parseFloat(e.target.value) })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      type="submit"
                      disabled={isSaving}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold"
                    >
                      {isSaving ? "Guardando..." : "Guardar Cambios"}
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* Integrations Tab */}
            {activeTab === "integrations" && (
              <div className="bg-white rounded-lg border border-gray-200 p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Integraciones</h2>

                <div className="space-y-4">
                  {[
                    { name: "Google Calendar", description: "Sincroniza tus eventos con Google Calendar", status: "not-connected" },
                    { name: "Slack", description: "Recibe notificaciones en tu workspace de Slack", status: "not-connected" },
                    { name: "Jira", description: "Sincroniza tus time entries con Jira", status: "not-connected" },
                    { name: "GitHub", description: "Vincula tus repositorios de GitHub", status: "not-connected" },
                  ].map((integration, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <div>
                        <h3 className="font-semibold text-gray-900">{integration.name}</h3>
                        <p className="text-sm text-gray-600">{integration.description}</p>
                      </div>
                      <Button
                        variant="outline"
                        className={`px-4 py-2 rounded-lg font-semibold ${
                          integration.status === "connected"
                            ? "text-red-600 hover:text-red-900"
                            : "text-blue-600 hover:text-blue-900"
                        }`}
                      >
                        {integration.status === "connected" ? "Desconectar" : "Conectar"}
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-900">
                    <strong>¿Necesitas otra integración?</strong> Contáctate con nuestro equipo de soporte para solicitar nuevas integraciones.
                  </p>
                </div>
              </div>
            )}

            {/* Backup Tab */}
            {activeTab === "backup" && (
              <div className="bg-white rounded-lg border border-gray-200 p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Backup y Exportación de Datos</h2>

                <div className="space-y-6">
                  <div className="p-6 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Exportar Todos los Datos</h3>
                        <p className="text-sm text-gray-600">
                          Descarga una copia de todos tus datos en formato JSON, incluyendo equipos, proyectos y configuración.
                        </p>
                      </div>
                      <Button
                        onClick={handleExportData}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold flex items-center gap-2 flex-shrink-0 ml-4"
                      >
                        <Download className="w-5 h-5" />
                        Exportar
                      </Button>
                    </div>
                  </div>

                  <div className="p-6 border border-red-200 bg-red-50 rounded-lg">
                    <h3 className="font-semibold text-red-900 mb-2">Zona de Peligro</h3>
                    <p className="text-sm text-red-800 mb-4">
                      Una vez eliminada tu cuenta, no hay vuelta atrás. Por favor, asegúrate de que lo deseas.
                    </p>
                    <Button
                      className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-semibold flex items-center gap-2"
                      onClick={() => alert("Se requiere confirmación adicional para eliminar la cuenta")}
                    >
                      <Trash2 className="w-5 h-5" />
                      Eliminar Cuenta Permanentemente
                    </Button>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">
                      <strong>Última copia de seguridad:</strong> Realizada hace 2 horas
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  )
}
