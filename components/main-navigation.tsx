"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  BarChart3, 
  Users, 
  DollarSign, 
  Calendar, 
  Settings, 
  LogOut, 
  User,
  FolderOpen,
  Clock,
  Building,
  FileText,
  Menu
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useAuth } from "@/lib/auth"

interface MainNavigationProps {
  isAuthenticated: boolean
}

export function MainNavigation({ isAuthenticated }: MainNavigationProps) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const { logout } = useAuth()

  const navigationItems = [
    {
      name: "Time Tracking",
      href: "/",
      icon: Calendar,
      description: "Track time with calendar view",
      category: "main"
    },
    {
      name: "Projects",
      href: "/projects",
      icon: FolderOpen,
      description: "Manage your projects",
      category: "main"
    },
    {
      name: "Time Entries",
      href: "/time-entries",
      icon: Clock,
      description: "View all time entries",
      category: "main"
    },
    {
      name: "Teams",
      href: "/teams",
      icon: Users,
      description: "Manage team members and availability",
      category: "teams"
    },
    {
      name: "Team Availability",
      href: "/team-availability",
      icon: Building,
      description: "View team availability calendar",
      category: "teams"
    },
    {
      name: "Budgets",
      href: "/budgets",
      icon: DollarSign,
      description: "Manage project and team budgets",
      category: "billing"
    },
    {
      name: "Invoices",
      href: "/invoices",
      icon: FileText,
      description: "View and manage invoices",
      category: "billing"
    },
    {
      name: "Analytics",
      href: "/analytics",
      icon: BarChart3,
      description: "View insights and reports",
      category: "analytics"
    },
  ]

  const settingsItems = [
    {
      name: "Profile",
      href: "/profile",
      icon: User,
      description: "Manage your profile settings"
    },
    {
      name: "Settings",
      href: "/settings",
      icon: Settings,
      description: "Configure application settings"
    },
  ]

  // Cerrar el panel al cambiar de ruta
  useEffect(() => {
    setIsPanelOpen(false)
    setIsOpen(false)
  }, [pathname])

  // Cerrar el panel al hacer clic fuera de él
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (!target.closest('.main-navigation') && !target.closest('.side-panel')) {
        setIsOpen(false)
        setIsPanelOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  if (!isAuthenticated) {
    return null
  }

  const handleLogout = () => {
    logout()
    setIsPanelOpen(false)
    setIsOpen(false)
  }

  const togglePanel = () => {
    setIsPanelOpen(!isPanelOpen)
    setIsOpen(false)
  }

  return (
    <>
      <div className="relative main-navigation">
        <Button
          variant="ghost"
          className="gap-2 text-gray-700 hover:text-accent hover:bg-gray-50"
          onClick={togglePanel}
        >
          <Menu className="h-5 w-5" />
          {/* <span className="hidden sm:inline">Menu</span> */}
        </Button>

        {/* Panel Lateral */}
        <div className={cn(
          "fixed inset-y-0 left-0 z-50 w-80 bg-white border-r border-gray-200 shadow-xl transform transition-transform duration-300 ease-in-out side-panel",
          isPanelOpen ? "translate-x-0" : "-translate-x-full"
        )}>
          {/* Header del Panel */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Eclipse Tracking</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsPanelOpen(false)}
              className="h-8 w-8 p-0"
            >
              ×
            </Button>
          </div>

          {/* Contenido del Panel */}
          <div className="h-full overflow-y-auto">
            <div className="p-4 space-y-6">
              {/* Navegación Principal */}
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  Main
                </h3>
                <div className="space-y-1">
                  {navigationItems.filter(item => item.category === "main").map((item) => {
                    const Icon = item.icon
                    const isActive = pathname === item.href
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                          isActive 
                            ? "bg-accent text-white shadow-sm" 
                            : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                        )}
                      >
                        <Icon className="h-5 w-5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{item.name}</p>
                          <p className={cn(
                            "text-xs truncate",
                            isActive ? "text-white/80" : "text-gray-600"
                          )}>
                            {item.description}
                          </p>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>

              {/* Equipos */}
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  Teams
                </h3>
                <div className="space-y-1">
                  {navigationItems.filter(item => item.category === "teams").map((item) => {
                    const Icon = item.icon
                    const isActive = pathname === item.href
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                          isActive 
                            ? "bg-blue-100 text-blue-900 border border-blue-200" 
                            : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                        )}
                      >
                        <Icon className="h-5 w-5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{item.name}</p>
                          <p className="text-xs text-gray-600 truncate">{item.description}</p>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>

              {/* Facturación y Analytics */}
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  Business
                </h3>
                <div className="space-y-1">
                  {navigationItems.filter(item => item.category === "billing" || item.category === "analytics").map((item) => {
                    const Icon = item.icon
                    const isActive = pathname === item.href
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                          isActive 
                            ? "bg-green-100 text-green-900 border border-green-200" 
                            : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                        )}
                      >
                        <Icon className="h-5 w-5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{item.name}</p>
                          <p className="text-xs text-gray-600 truncate">{item.description}</p>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>

              {/* Configuración */}
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  Settings
                </h3>
                <div className="space-y-1">
                  {settingsItems.map((item) => {
                    const Icon = item.icon
                    const isActive = pathname === item.href
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                          isActive 
                            ? "bg-purple-100 text-purple-900 border border-purple-200" 
                            : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                        )}
                      >
                        <Icon className="h-5 w-5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{item.name}</p>
                          <p className="text-xs text-gray-600 truncate">{item.description}</p>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>

              {/* Logout */}
              <div className="pt-4 border-t border-gray-200">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-red-50 hover:text-red-700 w-full transition-colors"
                >
                  <LogOut className="h-5 w-5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-left">Logout</p>
                    <p className="text-xs text-gray-600">Sign out of your account</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Overlay para móviles */}
        {isPanelOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setIsPanelOpen(false)}
          />
        )}
      </div>
    </>
  )
}