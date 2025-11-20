"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { LoginModal } from "@/components/login-modal"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth"
import { getUser } from "@/lib/api"
import type { TimeEntry } from "@/types"
import { User, Mail, Lock, Clock, TrendingUp, Bell, Globe } from "lucide-react"
import { format, subDays } from "date-fns"
import { es } from "date-fns/locale"

export default function ProfilePage() {
  const { isAuthenticated, user, logout } = useAuth()
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [activeTab, setActiveTab] = useState<"profile" | "password" | "preferences" | "stats">("profile")
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  // Profile form state
  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    avatar: "",
    bio: "",
    timezone: "America/New_York",
  })

  // Password form state
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  // Preferences state
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    pushNotifications: false,
    weeklyReports: true,
    dailySummary: true,
    darkMode: false,
  })

  // Stats (mock data)
  const [stats, setStats] = useState({
    totalHours: 0,
    averagePerWeek: 0,
    projects: 0,
    teams: 0,
  })

  // Load user data
  useEffect(() => {
    if (!isAuthenticated || !user?.id) return

    const loadUserData = async () => {
      setIsLoading(true)
      try {
        const userData = await getUser(user.id)
        setProfileData({
          firstName: userData.firstName || "",
          lastName: userData.lastName || "",
          email: userData.email,
          avatar: "",
          bio: "",
          timezone: "America/New_York",
        })
      } catch (error) {
        console.error("Error loading user data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadUserData()
  }, [isAuthenticated, user?.id])

  // Handle profile update
  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setIsSaving(true)

    try {
      // TODO: Implement actual API call to update profile
      await new Promise((resolve) => setTimeout(resolve, 1000))
      setMessage({ type: "success", text: "Perfil actualizado correctamente" })
    } catch (error) {
      setMessage({ type: "error", text: "Error al actualizar el perfil" })
    } finally {
      setIsSaving(false)
    }
  }

  // Handle password change
  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: "error", text: "Las contraseñas no coinciden" })
      return
    }

    if (passwordData.newPassword.length < 6) {
      setMessage({ type: "error", text: "La contraseña debe tener al menos 6 caracteres" })
      return
    }

    setIsSaving(true)
    try {
      // TODO: Implement actual API call to change password
      await new Promise((resolve) => setTimeout(resolve, 1000))
      setMessage({ type: "success", text: "Contraseña cambiada correctamente" })
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" })
    } catch (error) {
      setMessage({ type: "error", text: "Error al cambiar la contraseña" })
    } finally {
      setIsSaving(false)
    }
  }

  // Handle preferences update
  const handlePreferencesUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setIsSaving(true)

    try {
      // TODO: Implement actual API call to update preferences
      await new Promise((resolve) => setTimeout(resolve, 1000))
      setMessage({ type: "success", text: "Preferencias actualizadas correctamente" })
    } catch (error) {
      setMessage({ type: "error", text: "Error al actualizar las preferencias" })
    } finally {
      setIsSaving(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Acceso requerido</h2>
            <p className="text-gray-600 mb-6">Por favor inicia sesión para ver tu perfil.</p>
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
          <h1 className="text-3xl font-bold text-gray-900">Mi Perfil</h1>
          <p className="text-gray-600 mt-2">Gestiona tu información personal y preferencias</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* User Card */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
              <div className="text-center">
                <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                  <User className="w-10 h-10 text-blue-600" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {profileData.firstName} {profileData.lastName}
                </h2>
                <p className="text-sm text-gray-600 mt-1">{profileData.email}</p>
              </div>

              <Button
                variant="outline"
                className="w-full mt-6"
                onClick={() => {
                  logout()
                  setShowLoginModal(false)
                }}
              >
                Cerrar Sesión
              </Button>
            </div>

            {/* Navigation */}
            <div className="space-y-2">
              {[
                { id: "profile", label: "Perfil", icon: User },
                { id: "password", label: "Contraseña", icon: Lock },
                { id: "preferences", label: "Preferencias", icon: Bell },
                { id: "stats", label: "Estadísticas", icon: TrendingUp },
              ].map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? "bg-blue-100 text-blue-900"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{tab.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Alert Messages */}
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

            {/* Profile Tab */}
            {activeTab === "profile" && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Información Personal</h3>

                {isLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : (
                  <form onSubmit={handleProfileUpdate} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
                          Nombre
                        </Label>
                        <Input
                          id="firstName"
                          value={profileData.firstName}
                          onChange={(e) =>
                            setProfileData({ ...profileData, firstName: e.target.value })
                          }
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Tu nombre"
                        />
                      </div>
                      <div>
                        <Label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
                          Apellido
                        </Label>
                        <Input
                          id="lastName"
                          value={profileData.lastName}
                          onChange={(e) =>
                            setProfileData({ ...profileData, lastName: e.target.value })
                          }
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Tu apellido"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                        Email
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={profileData.email}
                        disabled
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                      />
                      <p className="text-sm text-gray-600 mt-2">El email no puede ser cambiado</p>
                    </div>

                    <div>
                      <Label htmlFor="timezone" className="block text-sm font-medium text-gray-700 mb-2">
                        Zona Horaria
                      </Label>
                      <select
                        id="timezone"
                        value={profileData.timezone}
                        onChange={(e) =>
                          setProfileData({ ...profileData, timezone: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="America/New_York">Hora de Nueva York (EST)</option>
                        <option value="America/Chicago">Hora Central (CST)</option>
                        <option value="America/Denver">Hora de las Montañas (MST)</option>
                        <option value="America/Los_Angeles">Hora del Pacífico (PST)</option>
                        <option value="Europe/London">Hora de Londres (GMT)</option>
                        <option value="Europe/Madrid">Hora de Madrid (CET)</option>
                        <option value="America/Argentina/Buenos_Aires">Buenos Aires (ART)</option>
                      </select>
                    </div>

                    <div>
                      <Label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
                        Biografía
                      </Label>
                      <Textarea
                        id="bio"
                        value={profileData.bio}
                        onChange={(e) =>
                          setProfileData({ ...profileData, bio: e.target.value })
                        }
                        placeholder="Cuéntanos sobre ti..."
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        rows={4}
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
                )}
              </div>
            )}

            {/* Password Tab */}
            {activeTab === "password" && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Cambiar Contraseña</h3>

                <form onSubmit={handlePasswordChange} className="space-y-6 max-w-md">
                  <div>
                    <Label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-2">
                      Contraseña Actual
                    </Label>
                    <Input
                      id="currentPassword"
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) =>
                        setPasswordData({ ...passwordData, currentPassword: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Tu contraseña actual"
                    />
                  </div>

                  <div>
                    <Label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-2">
                      Nueva Contraseña
                    </Label>
                    <Input
                      id="newPassword"
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) =>
                        setPasswordData({ ...passwordData, newPassword: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Tu nueva contraseña"
                    />
                  </div>

                  <div>
                    <Label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                      Confirmar Contraseña
                    </Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) =>
                        setPasswordData({ ...passwordData, confirmPassword: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Confirma tu nueva contraseña"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isSaving}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold"
                  >
                    {isSaving ? "Cambiando..." : "Cambiar Contraseña"}
                  </Button>
                </form>
              </div>
            )}

            {/* Preferences Tab */}
            {activeTab === "preferences" && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Preferencias de Notificaciones</h3>

                <form onSubmit={handlePreferencesUpdate} className="space-y-6">
                  <div className="space-y-4">
                    {[
                      { key: "emailNotifications", label: "Notificaciones por Email", description: "Recibe alertas importantes por email" },
                      { key: "pushNotifications", label: "Notificaciones Push", description: "Recibe notificaciones en el navegador" },
                      { key: "weeklyReports", label: "Reportes Semanales", description: "Resumen semanal de tu actividad" },
                      { key: "dailySummary", label: "Resumen Diario", description: "Resumen diario de tus horas" },
                      { key: "darkMode", label: "Modo Oscuro", description: "Activa el tema oscuro en la aplicación" },
                    ].map(({ key, label, description }) => (
                      <div key={key} className="flex items-start gap-4 pb-4 border-b border-gray-200 last:border-b-0">
                        <input
                          type="checkbox"
                          id={key}
                          checked={preferences[key as keyof typeof preferences]}
                          onChange={(e) =>
                            setPreferences({
                              ...preferences,
                              [key]: e.target.checked,
                            })
                          }
                          className="w-5 h-5 rounded border-gray-300 text-blue-600 mt-1"
                        />
                        <div className="flex-1">
                          <Label htmlFor={key} className="block text-sm font-medium text-gray-900">
                            {label}
                          </Label>
                          <p className="text-sm text-gray-600 mt-1">{description}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Button
                    type="submit"
                    disabled={isSaving}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold"
                  >
                    {isSaving ? "Guardando..." : "Guardar Preferencias"}
                  </Button>
                </form>
              </div>
            )}

            {/* Stats Tab */}
            {activeTab === "stats" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-gray-600">Total de Horas</p>
                      <Clock className="w-5 h-5 text-blue-600" />
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalHours}h</p>
                    <p className="text-xs text-gray-500 mt-2">Durante los últimos 30 días</p>
                  </div>

                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-gray-600">Promedio Semanal</p>
                      <TrendingUp className="w-5 h-5 text-green-600" />
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{stats.averagePerWeek}h</p>
                    <p className="text-xs text-gray-500 mt-2">Horas por semana</p>
                  </div>

                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-gray-600">Proyectos</p>
                      <Globe className="w-5 h-5 text-purple-600" />
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{stats.projects}</p>
                    <p className="text-xs text-gray-500 mt-2">Proyectos activos</p>
                  </div>

                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-gray-600">Equipos</p>
                      <User className="w-5 h-5 text-orange-600" />
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{stats.teams}</p>
                    <p className="text-xs text-gray-500 mt-2">Equipos en los que participas</p>
                  </div>
                </div>

                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Tendencia de Horas (Últimos 7 días)</h4>
                  <div className="space-y-2">
                    {[6, 5, 4, 3, 2, 1, 0].map((daysAgo) => (
                      <div key={daysAgo} className="flex items-center gap-4">
                        <div className="w-24 text-sm text-gray-600">
                          {format(subDays(new Date(), daysAgo), "EEEE", { locale: es })}
                        </div>
                        <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-blue-600 h-full transition-all"
                            style={{ width: `${Math.random() * 100}%` }}
                          ></div>
                        </div>
                        <div className="w-12 text-right text-sm font-medium text-gray-900">
                          {Math.round(Math.random() * 8)}h
                        </div>
                      </div>
                    ))}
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
