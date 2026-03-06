"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { LoginModal } from "@/components/login-modal"
import { AIIndicator } from "@/components/ai-indicator"
import { TimeEntryTable } from "@/components/time-entry-table"
import { TimeEntryModal } from "@/components/time-entry-modal"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth"
import { getTimeEntries, createTimeEntry, updateTimeEntry, deleteTimeEntry, getProjects } from "@/lib/api"
import type { TimeEntry, Project } from "@/types"
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval } from "date-fns"
import { es } from "date-fns/locale"
import { Calendar, Filter } from "lucide-react"

export default function TimeEntriesPage() {
  const { isAuthenticated, user } = useAuth()
  const [entries, setEntries] = useState<TimeEntry[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [showEntryModal, setShowEntryModal] = useState(false)
  const [selectedEntry, setSelectedEntry] = useState<TimeEntry | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  // Filters
  const [dateRange, setDateRange] = useState<"week" | "month" | "custom">("week")
  const [startDate, setStartDate] = useState(format(startOfWeek(new Date()), "yyyy-MM-dd"))
  const [endDate, setEndDate] = useState(format(endOfWeek(new Date()), "yyyy-MM-dd"))
  const [projectFilter, setProjectFilter] = useState<string>("")
  const [searchQuery, setSearchQuery] = useState("")

  // Statistics
  const [statistics, setStatistics] = useState({
    totalHours: 0,
    billableHours: 0,
    totalEntries: 0,
  })

  // Fetch data
  const fetchData = async () => {
    if (!isAuthenticated || !user?.id) return

    setIsLoading(true)
    try {
      const [entriesData, projectsData] = await Promise.all([
        getTimeEntries(),
        getProjects(),
      ])

      setEntries(entriesData)
      setProjects(projectsData)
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

  // Calculate statistics
  useEffect(() => {
    const filtered = getFilteredEntries()
    const totalHours = filtered.reduce((sum, entry) => {
      const hours = (new Date(entry.endTime).getTime() - new Date(entry.startTime).getTime()) / (1000 * 60 * 60)
      return sum + hours
    }, 0)

    const billableHours = filtered.reduce((sum, entry) => {
      if (!entry.billable) return sum
      const hours = (new Date(entry.endTime).getTime() - new Date(entry.startTime).getTime()) / (1000 * 60 * 60)
      return sum + hours
    }, 0)

    setStatistics({
      totalHours: Math.round(totalHours * 10) / 10,
      billableHours: Math.round(billableHours * 10) / 10,
      totalEntries: filtered.length,
    })
  }, [entries, dateRange, startDate, endDate, projectFilter, searchQuery])

  // Apply date range filter
  const getDateRange = () => {
    const now = new Date()
    switch (dateRange) {
      case "week":
        return {
          start: startOfWeek(now),
          end: endOfWeek(now),
        }
      case "month":
        return {
          start: startOfMonth(now),
          end: endOfMonth(now),
        }
      case "custom":
        return {
          start: new Date(startDate),
          end: new Date(endDate),
        }
      default:
        return { start: new Date(), end: new Date() }
    }
  }

  const getFilteredEntries = (): TimeEntry[] => {
    const { start, end } = getDateRange()

    return entries.filter((entry) => {
      const entryDate = new Date(entry.startTime)
      const withinDateRange = isWithinInterval(entryDate, { start, end })
      const matchesProject = !projectFilter || entry.projectId === projectFilter
      const matchesSearch =
        !searchQuery || entry.description.toLowerCase().includes(searchQuery.toLowerCase())

      return withinDateRange && matchesProject && matchesSearch
    })
  }

  const filteredEntries = getFilteredEntries()

  // Handle save entry
  const handleSaveEntry = async (entryData: Omit<TimeEntry, "id" | "createdAt">) => {
    setIsSaving(true)
    try {
      if (selectedEntry) {
        // Update
        await updateTimeEntry(selectedEntry.id, entryData)
        setEntries((prev) =>
          prev.map((e) => (e.id === selectedEntry.id ? { ...selectedEntry, ...entryData } : e))
        )
      } else {
        // Create
        const newEntry = await createTimeEntry(entryData)
        setEntries((prev) => [...prev, newEntry])
      }
      setShowEntryModal(false)
      setSelectedEntry(null)
    } catch (error) {
      console.error("Error saving entry:", error)
    } finally {
      setIsSaving(false)
    }
  }

  // Handle delete entry
  const handleDeleteEntry = async (id: string) => {
    if (confirm("¿Estás seguro de que deseas eliminar esta entrada?")) {
      try {
        await deleteTimeEntry(id)
        setEntries((prev) => prev.filter((e) => e.id !== id))
        setShowEntryModal(false)
        setSelectedEntry(null)
      } catch (error) {
        console.error("Error deleting entry:", error)
      }
    }
  }

  // Handle edit entry
  const handleEditEntry = (entry: TimeEntry) => {
    setSelectedEntry(entry)
    setShowEntryModal(true)
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Acceso requerido</h2>
            <p className="text-gray-600 mb-6">Por favor inicia sesión para ver tus entradas de tiempo.</p>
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
    <div className="min-h-screen bg-white">
      <Header />

      <main className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Entradas de Tiempo</h1>
            <p className="text-gray-600 mt-2">Gestiona y visualiza tus registros de tiempo</p>
          </div>
          <Button
            onClick={() => {
              setSelectedEntry(null)
              setShowEntryModal(true)
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold"
          >
            + Nuevo Tiempo
          </Button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200">
            <p className="text-sm font-medium text-blue-900 mb-2">Total de Horas</p>
            <p className="text-3xl font-bold text-blue-900">{statistics.totalHours}h</p>
            <p className="text-xs text-blue-700 mt-2">{statistics.totalEntries} entradas</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border border-green-200">
            <p className="text-sm font-medium text-green-900 mb-2">Horas Facturables</p>
            <p className="text-3xl font-bold text-green-900">{statistics.billableHours}h</p>
            <p className="text-xs text-green-700 mt-2">
              {statistics.totalHours > 0
                ? `${Math.round((statistics.billableHours / statistics.totalHours) * 100)}% del total`
                : "0%"}
            </p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 border border-purple-200">
            <p className="text-sm font-medium text-purple-900 mb-2">Período Seleccionado</p>
            <p className="text-lg font-bold text-purple-900">
              {dateRange === "week"
                ? "Esta semana"
                : dateRange === "month"
                  ? "Este mes"
                  : format(new Date(startDate), "d MMM", { locale: es })}
            </p>
            <p className="text-xs text-purple-700 mt-2">
              {format(new Date(startDate), "d MMM", { locale: es })} -{" "}
              {format(new Date(endDate), "d MMM", { locale: es })}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-gray-50 rounded-lg p-6 border border-gray-200 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-gray-700" />
            <h2 className="text-lg font-semibold text-gray-900">Filtros</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Date Range Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Período</label>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as "week" | "month" | "custom")}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="week">Esta semana</option>
                <option value="month">Este mes</option>
                <option value="custom">Personalizado</option>
              </select>
            </div>

            {/* Custom Date Range */}
            {dateRange === "custom" && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Desde</label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Hasta</label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </>
            )}

            {/* Project Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Proyecto</label>
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Todos los proyectos</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Search Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Buscar tarea</label>
              <Input
                type="text"
                placeholder="Describe de la tarea..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Time Entries Table */}
        <TimeEntryTable
          entries={filteredEntries}
          projects={projects}
          isLoading={isLoading}
          onEdit={handleEditEntry}
          onDelete={handleDeleteEntry}
        />
      </main>

      {/* Time Entry Modal */}
      <TimeEntryModal
        isOpen={showEntryModal}
        onClose={() => {
          setShowEntryModal(false)
          setSelectedEntry(null)
        }}
        onSave={async () => {
          // Handle save through the modal's internal state
        }}
        onDelete={async () => {
          if (selectedEntry) {
            await handleDeleteEntry(selectedEntry.id)
          }
        }}
        selectedEntry={selectedEntry}
        newEntry={selectedEntry || {}}
        projects={projects}
        isLoading={isSaving}
        onEntryChange={() => {}}
      />

      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
      <AIIndicator context="time-tracking" position="top-right" variant="badge" />
    </div>
  )
}
