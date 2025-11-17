"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { format, addDays, startOfWeek, endOfWeek, eachDayOfInterval, differenceInHours } from "date-fns"
import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { CalendarView } from "@/components/calendar-view"
import { TimeEntryModal } from "@/components/time-entry-modal"
import { ProjectFormModal } from "@/components/project-form-modal"
import { LoginModal } from "@/components/login-modal"
import { useAuth } from "@/lib/auth"
import { getTimeEntries, createTimeEntry, updateTimeEntry, deleteTimeEntry, getProjects, createProject } from "@/lib/api"
import type { TimeEntry, Project } from "@/types"
import { useRouter } from "next/navigation"

// ===== CONSTANTS AND TYPES =====
const TIME_SLOTS = Array.from({ length: 24 }, (_, i) => i)
const MAX_EDIT_HOURS = 24

interface CalendarSelection {
  day: number
  hour: number
}

// ===== CUSTOM HOOKS =====
const useWeekDays = (currentDate: Date) => {
  const [weekDays, setWeekDays] = useState<Date[]>([])

  const updateWeekDays = useCallback((date: Date) => {
    try {
      const validDate = date instanceof Date && !isNaN(date.getTime()) ? date : new Date()
      
      const start = startOfWeek(validDate, { weekStartsOn: 0 })
      const end = endOfWeek(validDate, { weekStartsOn: 0 })
      
      if (!(start instanceof Date) || isNaN(start.getTime()) || !(end instanceof Date) || isNaN(end.getTime())) {
        throw new Error("Invalid date range")
      }

      const days = eachDayOfInterval({ start, end })
      setWeekDays(days)
    } catch (error) {
      console.error("Error updating week days:", error)
      // Fallback: create current week manually
      const today = new Date()
      const days = Array.from({ length: 7 }, (_, i) => {
        const day = new Date(today)
        day.setDate(today.getDate() - today.getDay() + i)
        return day
      })
      setWeekDays(days)
    }
  }, [])

  useEffect(() => {
    updateWeekDays(currentDate)
  }, [currentDate, updateWeekDays])

  return { weekDays, updateWeekDays }
}

const useTimeTracking = () => {
  const [isTracking, setIsTracking] = useState(false)
  const [trackingStartTime, setTrackingStartTime] = useState<Date | null>(null)
  const [elapsedTime, setElapsedTime] = useState("00:00:00")
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (isTracking && trackingStartTime) {
      timerRef.current = setInterval(() => {
        const now = new Date()
        const diffMs = now.getTime() - trackingStartTime.getTime()

        const hours = Math.floor(diffMs / (1000 * 60 * 60))
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
        const seconds = Math.floor((diffMs % (1000 * 60)) / 1000)

        setElapsedTime(
          `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
        )
      }, 1000)

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current)
        }
      }
    }
  }, [isTracking, trackingStartTime])

  const startTracking = useCallback(() => {
    const now = new Date()
    setTrackingStartTime(now)
    setIsTracking(true)
    setElapsedTime("00:00:00")
  }, [])

  const stopTracking = useCallback(() => {
    setIsTracking(false)
    if (timerRef.current) {
      clearInterval(timerRef.current)
    }
    return trackingStartTime
  }, [trackingStartTime])

  return {
    isTracking,
    elapsedTime,
    trackingStartTime,
    startTracking,
    stopTracking
  }
}

const useCalendarSelection = () => {
  const [isSelecting, setIsSelecting] = useState(false)
  const [selectionStart, setSelectionStart] = useState<CalendarSelection | null>(null)
  const [selectionEnd, setSelectionEnd] = useState<CalendarSelection | null>(null)

  const startSelection = useCallback((day: number, hour: number) => {
    setIsSelecting(true)
    setSelectionStart({ day, hour })
    setSelectionEnd({ day, hour })
  }, [])

  const updateSelection = useCallback((day: number, hour: number) => {
    if (isSelecting && selectionStart) {
      setSelectionEnd({ day, hour })
    }
  }, [isSelecting, selectionStart])

  const endSelection = useCallback(() => {
    setIsSelecting(false)
    setSelectionStart(null)
    setSelectionEnd(null)
  }, [])

  return {
    isSelecting,
    selectionStart,
    selectionEnd,
    startSelection,
    updateSelection,
    endSelection
  }
}

// ===== MAIN COMPONENT =====
export default function Home() {
  const [isLoaded, setIsLoaded] = useState(false)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoadingData, setIsLoadingData] = useState(false)
  const [dataError, setDataError] = useState<string | null>(null)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [showProjectModal, setShowProjectModal] = useState(false)
  const [selectedEntry, setSelectedEntry] = useState<TimeEntry | null>(null)
  const [newEntry, setNewEntry] = useState<Partial<TimeEntry>>({
    projectId: "",
    description: "",
    startTime: new Date(),
    endTime: new Date(),
    billable: true // Agregar billable con valor por defecto
  })

  const { isAuthenticated, user } = useAuth()
  const { weekDays } = useWeekDays(currentDate)
  const { isTracking, elapsedTime, startTracking, stopTracking } = useTimeTracking()
  const { isSelecting, selectionStart, selectionEnd, startSelection, updateSelection, endSelection } = useCalendarSelection()
  const router = useRouter()

  // ===== DATA MANAGEMENT =====
  const fetchData = useCallback(async () => {
    if (!isAuthenticated || weekDays.length === 0) return

    setIsLoadingData(true)
    setDataError(null)

    try {
      const start = format(weekDays[0], "yyyy-MM-dd")
      const end = format(weekDays[6], "yyyy-MM-dd")

      const [entriesData, projectsData] = await Promise.all([
        getTimeEntries({
          desde: start,
          hasta: end,
          person: user?.id,
        }),
        getProjects(),
      ])

      setTimeEntries(entriesData)
      setProjects(projectsData)

      // Set default project if none selected
      if (projectsData.length > 0 && !newEntry.projectId) {
        setNewEntry(prev => ({ ...prev, projectId: projectsData[0].id }))
      }
    } catch (error) {
      console.error("Error fetching data:", error)
      setDataError("Failed to load data. Please try again.")
    } finally {
      setIsLoadingData(false)
    }
  }, [isAuthenticated, weekDays, user?.id, newEntry.projectId])

  // ===== EFFECTS =====
  useEffect(() => {
    if (isAuthenticated) {
      router.push("/dashboard")
    }
  }, [isAuthenticated, router])

  useEffect(() => {
    setIsLoaded(true)
    setCurrentDate(new Date())
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // ===== CHECK AUTH =====

  if (isAuthenticated) {
    return null // O un loading spinner
  }

  // ===== DATE NAVIGATION =====
  const handlePreviousWeek = () => setCurrentDate(prev => addDays(prev, -7))
  const handleNextWeek = () => setCurrentDate(prev => addDays(prev, 7))
  const handleToday = () => setCurrentDate(new Date())

  // ===== TIME TRACKING =====
  const toggleTracking = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true)
      return
    }

    if (isTracking) {
      const startTime = stopTracking()
      if (startTime) {
        const now = new Date()
        setNewEntry({
          projectId: projects[0]?.id || "",
          startTime: startTime,
          endTime: now,
          description: "",
          billable: true
        })
        setShowModal(true)
      }
    } else {
      startTracking()
    }
  }

  // ===== CALENDAR SELECTION =====
  const handleCellMouseDown = (day: number, hour: number) => {
    if (!isAuthenticated) {
      setShowLoginModal(true)
      return
    }
    startSelection(day, hour)
  }

  const handleCellMouseMove = (day: number, hour: number) => {
    updateSelection(day, hour)
  }

  const handleCellMouseUp = () => {
    if (!isAuthenticated || !isSelecting || !selectionStart || !selectionEnd || weekDays.length === 0) {
      endSelection()
      return
    }

    try {
      const startDayIndex = Math.min(Math.max(selectionStart.day, 0), weekDays.length - 1)
      const endDayIndex = Math.min(Math.max(selectionEnd.day, 0), weekDays.length - 1)

      const startDay = weekDays[startDayIndex]
      const endDay = weekDays[endDayIndex]

      if (!(startDay instanceof Date) || !(endDay instanceof Date)) {
        endSelection()
        return
      }

      const startHour = Math.min(selectionStart.hour, selectionEnd.hour)
      const endHour = Math.max(selectionStart.hour, selectionEnd.hour) + 1

      const startTime = new Date(startDay)
      startTime.setHours(startHour, 0, 0, 0)

      const endTime = new Date(endDay)
      endTime.setHours(endHour, 0, 0, 0)

      setNewEntry({
        projectId: projects[0]?.id || "",
        startTime,
        endTime,
        description: "",
        billable: true
      })
      setShowModal(true)
    } catch (error) {
      console.error("Error creating time entry from selection:", error)
    } finally {
      endSelection()
    }
  }

  // ===== MODAL MANAGEMENT =====
  const handleCloseModal = () => {
    setShowModal(false)
    setSelectedEntry(null)
    setNewEntry({
      projectId: projects[0]?.id || "",
      description: "",
      startTime: new Date(),
      endTime: new Date(),
    })
  }

  const handleSaveEntry = async () => {
    if (!newEntry.startTime || !newEntry.endTime || !newEntry.projectId) {
      return
    }

    try {
      setIsLoadingData(true)

      if (selectedEntry) {
        const updatedEntry = await updateTimeEntry(selectedEntry.id, {
          projectId: newEntry.projectId,
          startTime: newEntry.startTime,
          endTime: newEntry.endTime,
          description: newEntry.description || "",
          billable: newEntry.billable ?? true // Agregar billable con valor por defecto
        })

        // CORREGIDO: Filtrar posibles valores undefined
        setTimeEntries(prev => prev.map(entry => 
          entry.id === selectedEntry.id ? updatedEntry : entry
        ).filter((entry): entry is TimeEntry => entry !== undefined))
      } else {
        // CORREGIDO: Incluir todas las propiedades requeridas
        const createdEntry = await createTimeEntry({
          projectId: newEntry.projectId,
          startTime: newEntry.startTime,
          endTime: newEntry.endTime,
          description: newEntry.description || "",
          billable: newEntry.billable ?? true // Agregar billable con valor por defecto
        })

        setTimeEntries(prev => [...prev, createdEntry])
      }

      handleCloseModal()
    } catch (error) {
      console.error("Error saving time entry:", error)
      alert("Failed to save time entry. Please try again.")
    } finally {
      setIsLoadingData(false)
    }
  }

  const handleDeleteEntry = async () => {
    if (!selectedEntry) return

    try {
      setIsLoadingData(true)
      await deleteTimeEntry(selectedEntry.id)
      setTimeEntries(prev => prev.filter(entry => entry.id !== selectedEntry.id))
      handleCloseModal()
    } catch (error) {
      console.error("Error deleting time entry:", error)
      alert("Failed to delete time entry. Please try again.")
    } finally {
      setIsLoadingData(false)
    }
  }

  const handleEditEntry = (entry: TimeEntry) => {
    const now = new Date()
    const entryDate = new Date(entry.createdAt)
    const hoursDiff = differenceInHours(now, entryDate)

    if (hoursDiff > MAX_EDIT_HOURS) {
      alert("Entries older than 24 hours cannot be edited.")
      return
    }

    setSelectedEntry(entry)
    setNewEntry({
      projectId: entry.projectId,
      startTime: entry.startTime,
      endTime: entry.endTime,
      description: entry.description,
      billable: entry.billable // Incluir billable
    })
    setShowModal(true)
  }

  // ===== PROJECT MANAGEMENT =====
  const handleAddProject = async (projectData: Omit<Project, "id">) => {
    if (projectData.name.trim() === "") return

    try {
      const newProject = await createProject(projectData)
      setProjects(prev => [...prev, newProject])
      setShowProjectModal(false)
    } catch (error) {
      console.error("Error creating project:", error)
      alert("Failed to create project. Please try again.")
    }
  }

  // ===== RENDER =====
  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="flex h-[calc(100vh-64px)]">
        <Sidebar
          isAuthenticated={isAuthenticated}
          isTracking={isTracking}
          elapsedTime={elapsedTime}
          projects={projects}
          timeEntries={timeEntries}
          isLoadingData={isLoadingData}
          newEntry={newEntry}
          onDescriptionChange={(description) => setNewEntry(prev => ({ ...prev, description }))}
          onProjectChange={(projectId) => setNewEntry(prev => ({ ...prev, projectId }))}
          onToggleTracking={toggleTracking}
          onShowProjectModal={() => setShowProjectModal(true)}
          onShowLoginModal={() => setShowLoginModal(true)}
          onEditEntry={handleEditEntry}
        />

        <CalendarView
          weekDays={weekDays}
          timeSlots={TIME_SLOTS}
          timeEntries={timeEntries}
          projects={projects}
          isAuthenticated={isAuthenticated}
          isLoadingData={isLoadingData}
          isSelecting={isSelecting}
          selectionStart={selectionStart}
          selectionEnd={selectionEnd}
          onPreviousWeek={handlePreviousWeek}
          onNextWeek={handleNextWeek}
          onToday={handleToday}
          onCellMouseDown={handleCellMouseDown}
          onCellMouseMove={handleCellMouseMove}
          onCellMouseUp={handleCellMouseUp}
          onEditEntry={handleEditEntry}
          onShowLoginModal={() => setShowLoginModal(true)}
        />
      </main>

      <TimeEntryModal
        isOpen={showModal}
        onClose={handleCloseModal}
        onSave={handleSaveEntry}
        onDelete={handleDeleteEntry}
        selectedEntry={selectedEntry}
        newEntry={newEntry}
        projects={projects}
        isLoading={isLoadingData}
        onEntryChange={setNewEntry}
      />

      <ProjectFormModal
        isOpen={showProjectModal}
        onClose={() => setShowProjectModal(false)}
        onSave={handleAddProject}
      />

      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  )
}