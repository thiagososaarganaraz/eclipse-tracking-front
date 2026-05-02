// app/dashboard/page.tsx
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

      setWeekDays(eachDayOfInterval({ start, end }))
    } catch (error) {
      console.error("Error updating week days:", error)
      const today = new Date()
      setWeekDays(Array.from({ length: 7 }, (_, i) => {
        const day = new Date(today)
        day.setDate(today.getDate() - today.getDay() + i)
        return day
      }))
    }
  }, [])

  useEffect(() => {
    updateWeekDays(currentDate)
  }, [currentDate, updateWeekDays])

  return { weekDays }
}

const useTimeTracking = () => {
  const [isTracking, setIsTracking] = useState(false)
  const [trackingStartTime, setTrackingStartTime] = useState<Date | null>(null)
  const [elapsedTime, setElapsedTime] = useState("00:00:00")
  const timerRef = useRef<NodeJS.Timeout | null>(null)

useEffect(() => {
    // Si no estamos trackeando, no hacemos nada
    if (!isTracking || !trackingStartTime) return;

    const interval = setInterval(() => {
      const diffMs = new Date().getTime() - trackingStartTime.getTime()
      const hours = Math.floor(diffMs / (1000 * 60 * 60))
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diffMs % (1000 * 60)) / 1000)

      setElapsedTime(
        `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
      )
    }, 1000)

    // Guardamos en la ref por si acaso, aunque con la variable local basta
    timerRef.current = interval;

    // Limpieza: Siempre devolvemos una función clara que no retorne null
    return () => {
      clearInterval(interval);
      timerRef.current = null;
    };
  }, [isTracking, trackingStartTime]);

  const startTracking = useCallback(() => {
    setTrackingStartTime(new Date())
    setIsTracking(true)
    setElapsedTime("00:00:00")
  }, [])

  const stopTracking = useCallback(() => {
    setIsTracking(false)
    if (timerRef.current) clearInterval(timerRef.current)
    return trackingStartTime
  }, [trackingStartTime])

  return { isTracking, elapsedTime, startTracking, stopTracking }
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

  return { isSelecting, selectionStart, selectionEnd, startSelection, updateSelection, endSelection }
}

// Hook modularizado para separar la lógica de la API (Fetching, Updating, Deleting)
const useTimeTrackerData = (isAuthenticated: boolean, userId: string | undefined, weekDays: Date[]) => {
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoadingData, setIsLoadingData] = useState(false)

  const fetchData = useCallback(async () => {
    if (!isAuthenticated || weekDays.length === 0) return

    setIsLoadingData(true)
    try {
      const start = format(weekDays[0], "yyyy-MM-dd")
      const end = format(weekDays[6], "yyyy-MM-dd")

      const [entriesData, projectsData] = await Promise.all([
        getTimeEntries({ desde: start, hasta: end, person: userId }),
        getProjects(),
      ])

      setTimeEntries(entriesData)
      setProjects(projectsData)
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setIsLoadingData(false)
    }
  }, [isAuthenticated, weekDays, userId])

  useEffect(() => {
    fetchData()
  }, [fetchData])

// Dentro de useTimeTrackerData...

const saveEntry = async (newEntry: Partial<TimeEntry>, selectedEntryId?: string) => {
  if (!newEntry.startTime || !newEntry.endTime || !newEntry.projectId) return false

  setIsLoadingData(true)
  try {
    const payload = {
      projectId: newEntry.projectId,
      startTime: new Date(newEntry.startTime),
      endTime: new Date(newEntry.endTime),
      description: newEntry.description || "",
      billable: newEntry.billable ?? true
    }

    if (selectedEntryId) {
      // Si la función es void, simplemente esperamos a que termine.
      // Si algo sale mal, el catch se encargará del error.
      const updatedEntry = await updateTimeEntry(selectedEntryId, payload);
      
      setTimeEntries(prev => 
        prev.map(entry => {
          if (entry.id === selectedEntryId) {
            // Combinamos los datos antiguos con los nuevos para 
            // asegurar que tenemos un objeto TimeEntry completo.
            return { ...entry, ...payload } as TimeEntry;
          }
          return entry;
        })
      );
    } else {
      const createdEntry = await createTimeEntry(payload);
      // Si createTimeEntry también es void, podrías necesitar una lógica similar,
      // pero usualmente la creación sí debería retornar el objeto con su ID.
      if (createdEntry) {
        setTimeEntries(prev => [...prev, createdEntry as TimeEntry]);
      }
    }
    return true
  } catch (error) {
    console.error("Error saving time entry:", error)
    return false
  } finally {
    setIsLoadingData(false)
  }
}

  const deleteEntry = async (id: string) => {
    setIsLoadingData(true)
    try {
      await deleteTimeEntry(id)
      setTimeEntries(prev => prev.filter(entry => entry.id !== id))
      return true
    } catch (error) {
      console.error("Error deleting time entry:", error)
      return false
    } finally {
      setIsLoadingData(false)
    }
  }

  const addProject = async (projectData: Omit<Project, "id">) => {
    if (projectData.name.trim() === "") return false
    try {
      const newProject = await createProject(projectData)
      setProjects(prev => [...prev, newProject])
      return true
    } catch (error) {
      console.error("Error creating project:", error)
      return false
    }
  }

  return { timeEntries, projects, isLoadingData, saveEntry, deleteEntry, addProject }
}

// ===== MAIN COMPONENT =====
export default function Dashboard() {
  const router = useRouter()
  const { isAuthenticated, user } = useAuth()
  
  // States locales de la vista
  const [currentDate, setCurrentDate] = useState(new Date())
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [showProjectModal, setShowProjectModal] = useState(false)
  
  const [selectedEntry, setSelectedEntry] = useState<TimeEntry | null>(null)
  const [newEntry, setNewEntry] = useState<Partial<TimeEntry>>({
    projectId: "", description: "", startTime: new Date(), endTime: new Date(), billable: true
  })

  // Custom Hooks
  const { weekDays } = useWeekDays(currentDate)
  const { isTracking, elapsedTime, startTracking, stopTracking } = useTimeTracking()
  const { isSelecting, selectionStart, selectionEnd, startSelection, updateSelection, endSelection } = useCalendarSelection()
  const { timeEntries, projects, isLoadingData, saveEntry, deleteEntry, addProject } = useTimeTrackerData(isAuthenticated, user?.id, weekDays)

  // Redirect de seguridad
  useEffect(() => {
    if (!isAuthenticated) router.push("/")
  }, [isAuthenticated, router])

  // Asignar proyecto por defecto si no hay uno seleccionado al cargar los proyectos
  useEffect(() => {
    if (projects.length > 0 && !newEntry.projectId) {
      setNewEntry(prev => ({ ...prev, projectId: projects[0].id }))
    }
  }, [projects, newEntry.projectId])

  // ===== DATE NAVIGATION =====
  const handlePreviousWeek = () => setCurrentDate(prev => addDays(prev, -7))
  const handleNextWeek = () => setCurrentDate(prev => addDays(prev, 7))
  const handleToday = () => setCurrentDate(new Date())

  // ===== TIME TRACKING =====
  const toggleTracking = () => {
    if (!isAuthenticated) return setShowLoginModal(true)

    if (isTracking) {
      const startTime = stopTracking()
      if (startTime) {
        setNewEntry({
          projectId: projects[0]?.id || "",
          startTime,
          endTime: new Date(),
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
    if (!isAuthenticated) return setShowLoginModal(true)
    startSelection(day, hour)
  }

  const handleCellMouseUp = () => {
    if (!isAuthenticated || !isSelecting || !selectionStart || !selectionEnd || weekDays.length === 0) {
      return endSelection()
    }

    try {
      const startDayIndex = Math.min(Math.max(selectionStart.day, 0), weekDays.length - 1)
      const endDayIndex = Math.min(Math.max(selectionEnd.day, 0), weekDays.length - 1)
      const startDay = weekDays[startDayIndex]
      const endDay = weekDays[endDayIndex]

      if (!(startDay instanceof Date) || !(endDay instanceof Date)) return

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
    } finally {
      endSelection()
    }
  }

  // ===== MODAL ACTIONS =====
  const resetAndCloseModal = () => {
    setShowModal(false)
    setSelectedEntry(null)
    setNewEntry({
      projectId: projects[0]?.id || "", description: "", startTime: new Date(), endTime: new Date(), billable: true
    })
  }

  const handleSaveEntry = async () => {
    const success = await saveEntry(newEntry, selectedEntry?.id)
    if (success) resetAndCloseModal()
    else alert("Failed to save time entry. Please try again.")
  }

  const handleDeleteEntry = async () => {
    if (!selectedEntry) return
    const success = await deleteEntry(selectedEntry.id)
    if (success) resetAndCloseModal()
    else alert("Failed to delete time entry. Please try again.")
  }

  const handleEditEntry = (entry: TimeEntry) => {
    const hoursDiff = differenceInHours(new Date(), new Date(entry.createdAt))
    if (hoursDiff > MAX_EDIT_HOURS) {
      return alert("Entries older than 24 hours cannot be edited.")
    }

    setSelectedEntry(entry)
    setNewEntry({
      projectId: entry.projectId,
      startTime: entry.startTime,
      endTime: entry.endTime,
      description: entry.description,
      billable: entry.billable
    })
    setShowModal(true)
  }

  const handleAddProject = async (projectData: Omit<Project, "id">) => {
    const success = await addProject(projectData)
    if (success) setShowProjectModal(false)
    else alert("Failed to create project. Please try again.")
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
          onCellMouseMove={(day, hour) => updateSelection(day, hour)}
          onCellMouseUp={handleCellMouseUp}
          onEditEntry={handleEditEntry}
          onShowLoginModal={() => setShowLoginModal(true)}
        />
      </main>

      <TimeEntryModal
        isOpen={showModal}
        onClose={resetAndCloseModal}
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