"use client"

import { useState, useEffect, useRef } from "react"
import { format, addDays, startOfWeek, endOfWeek, eachDayOfInterval, differenceInHours, parseISO } from "date-fns"
import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { CalendarView } from "@/components/calendar-view"
import { TimeEntryModal } from "@/components/time-entry-modal"
import { ProjectFormModal } from "@/components/project-form-modal"
import { LoginModal } from "@/components/login-modal"
import { useAuth } from "@/lib/auth"
import { getTimeEntries, createTimeEntry, updateTimeEntry, deleteTimeEntry, getProjects } from "@/lib/api"
import type { TimeEntry, Project } from "@/types"

export default function Home() {
  const [isLoaded, setIsLoaded] = useState(false)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [weekDays, setWeekDays] = useState<Date[]>([])
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoadingData, setIsLoadingData] = useState(false)
  const [dataError, setDataError] = useState<string | null>(null)
  const [showLoginModal, setShowLoginModal] = useState(false)

  // Time tracking state
  const [isTracking, setIsTracking] = useState(false)
  const [trackingStartTime, setTrackingStartTime] = useState<Date | null>(null)
  const [elapsedTime, setElapsedTime] = useState("00:00:00")
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Modal state
  const [showModal, setShowModal] = useState(false)
  const [selectedEntry, setSelectedEntry] = useState<TimeEntry | null>(null)
  const [newEntry, setNewEntry] = useState<Partial<TimeEntry>>({
    projectId: "",
    description: "",
    startTime: new Date(),
    endTime: new Date(),
  })

  // Calendar selection state
  const [isSelecting, setIsSelecting] = useState(false)
  const [selectionStart, setSelectionStart] = useState<{ day: number; hour: number } | null>(null)
  const [selectionEnd, setSelectionEnd] = useState<{ day: number; hour: number } | null>(null)

  // New project state
  const [showProjectModal, setShowProjectModal] = useState(false)

  // Auth state
  const { isAuthenticated, user } = useAuth()

  // Time slots for the calendar (5 AM to 11 PM)
  const timeSlots = Array.from({ length: 19 }, (_, i) => i + 5)

  const updateWeekDays = (date: Date) => {
    try {
      // Ensure we have a valid date
      if (!(date instanceof Date) || isNaN(date.getTime())) {
        date = new Date() // Fallback to current date
      }

      // Use try-catch for each date-fns operation
      try {
        const start = startOfWeek(date, { weekStartsOn: 0 })
        const end = endOfWeek(date, { weekStartsOn: 0 })

        // Validate start and end dates
        if (!(start instanceof Date) || isNaN(start.getTime()) || !(end instanceof Date) || isNaN(end.getTime())) {
          throw new Error("Invalid start or end date")
        }

        const days = eachDayOfInterval({ start, end })
        setWeekDays(days)
      } catch (error) {
        console.error("Error in date-fns operations:", error)
        // Create a fallback week manually
        const today = new Date()
        const days = []
        for (let i = 0; i < 7; i++) {
          const day = new Date(today)
          day.setDate(today.getDate() - today.getDay() + i)
          days.push(day)
        }
        setWeekDays(days)
      }
    } catch (error) {
      console.error("Error updating week days:", error)
      setWeekDays([]) // Set empty array as last resort
    }
  }

  // Fetch data from API
  const fetchData = async () => {
    if (!isAuthenticated) return

    setIsLoadingData(true)
    setDataError(null)

    try {
      // Get start and end of current week for date filtering
      const start =
        weekDays.length > 0 ? format(weekDays[0], "yyyy-MM-dd") : format(startOfWeek(new Date()), "yyyy-MM-dd")
      const end = weekDays.length > 0 ? format(weekDays[6], "yyyy-MM-dd") : format(endOfWeek(new Date()), "yyyy-MM-dd")

      // Fetch time entries for the current week
      const [entriesData, projectsData] = await Promise.all([
        getTimeEntries({
          desde: start,
          hasta: end,
          person: user?.id,
        }),
        getProjects(),
      ])

      // Process dates from API (they might come as strings)
      const processedEntries = entriesData.map((entry) => ({
        ...entry,
        startTime: entry.startTime instanceof Date ? entry.startTime : parseISO(entry.startTime as unknown as string),
        endTime: entry.endTime instanceof Date ? entry.endTime : parseISO(entry.endTime as unknown as string),
        createdAt: entry.createdAt instanceof Date ? entry.createdAt : parseISO(entry.createdAt as unknown as string),
      }))

      setTimeEntries(processedEntries)
      setProjects(projectsData)

      // Set default project ID if we have projects
      if (projectsData.length > 0 && !newEntry.projectId) {
        setNewEntry((prev) => ({ ...prev, projectId: projectsData[0].id }))
      }
    } catch (error) {
      console.error("Error fetching data:", error)
      setDataError("Failed to load data. Please try again.")
    } finally {
      setIsLoadingData(false)
    }
  }

  useEffect(() => {
    setIsLoaded(true)

    // Initialize with current date
    const initialDate = new Date()
    setCurrentDate(initialDate)
    updateWeekDays(initialDate)
  }, [])

  useEffect(() => {
    updateWeekDays(currentDate)
  }, [currentDate])

  // Fetch data when week changes or user authenticates
  useEffect(() => {
    if (isAuthenticated && weekDays.length > 0) {
      fetchData()
    }
  }, [isAuthenticated, weekDays])

  // Timer effect for tracking
  useEffect(() => {
    if (isTracking && trackingStartTime) {
      timerRef.current = setInterval(() => {
        const now = new Date()
        const diffMs = now.getTime() - trackingStartTime.getTime()

        const hours = Math.floor(diffMs / (1000 * 60 * 60))
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
        const seconds = Math.floor((diffMs % (1000 * 60)) / 1000)

        setElapsedTime(
          `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`,
        )
      }, 1000)

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current)
        }
      }
    }
  }, [isTracking, trackingStartTime])

  const handlePreviousWeek = () => {
    setCurrentDate((prevDate) => addDays(prevDate, -7))
  }

  const handleNextWeek = () => {
    setCurrentDate((prevDate) => addDays(prevDate, 7))
  }

  const handleToday = () => {
    setCurrentDate(new Date())
  }

  // Time tracking functions
  const toggleTracking = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true)
      return
    }

    if (isTracking) {
      // Stop tracking and open modal
      setIsTracking(false)
      if (trackingStartTime) {
        const now = new Date()
        setNewEntry({
          projectId: projects.length > 0 ? projects[0].id : "",
          startTime: trackingStartTime,
          endTime: now,
          description: "",
        })
        setShowModal(true)
      }
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    } else {
      // Start tracking
      const now = new Date()
      setTrackingStartTime(now)
      setIsTracking(true)
      setElapsedTime("00:00:00")
    }
  }

  // Calendar selection functions
  const handleCellMouseDown = (day: number, hour: number) => {
    if (!isAuthenticated) {
      setShowLoginModal(true)
      return
    }

    setIsSelecting(true)
    setSelectionStart({ day, hour })
    setSelectionEnd({ day, hour })
  }

  const handleCellMouseMove = (day: number, hour: number) => {
    if (isSelecting && selectionStart) {
      setSelectionEnd({ day, hour })
    }
  }

  const handleCellMouseUp = () => {
    if (!isAuthenticated) {
      return
    }

    if (isSelecting && selectionStart && selectionEnd && weekDays.length > 0) {
      // Ensure valid day indices
      const startDayIndex = Math.min(Math.max(selectionStart.day, 0), weekDays.length - 1)
      const endDayIndex = Math.min(Math.max(selectionEnd.day, 0), weekDays.length - 1)

      const startDay = weekDays[startDayIndex]
      const endDay = weekDays[endDayIndex]

      if (!(startDay instanceof Date) || !(endDay instanceof Date)) {
        setIsSelecting(false)
        setSelectionStart(null)
        setSelectionEnd(null)
        return
      }

      // Ensure start is before end
      const startHour = Math.min(selectionStart.hour, selectionEnd.hour)
      const endHour = Math.max(selectionStart.hour, selectionEnd.hour) + 1 // Add 1 hour to end

      const startTime = new Date(startDay)
      startTime.setHours(startHour + 5, 0, 0, 0) // +5 because our timeSlots start at 5 AM

      const endTime = new Date(endDay)
      endTime.setHours(endHour + 5, 0, 0, 0) // +5 because our timeSlots start at 5 AM

      setNewEntry({
        projectId: projects.length > 0 ? projects[0].id : "",
        startTime,
        endTime,
        description: "",
      })

      setShowModal(true)
    }

    setIsSelecting(false)
    setSelectionStart(null)
    setSelectionEnd(null)
  }

  // Modal functions
  const handleCloseModal = () => {
    setShowModal(false)
    setSelectedEntry(null)
    setNewEntry({
      projectId: projects.length > 0 ? projects[0].id : "",
      description: "",
      startTime: new Date(),
      endTime: new Date(),
    })
  }

  const handleSaveEntry = async () => {
    if (!newEntry.startTime || !newEntry.endTime || !newEntry.projectId) {
      return
    }

    // Validate dates
    if (
      !(newEntry.startTime instanceof Date) ||
      isNaN(newEntry.startTime.getTime()) ||
      !(newEntry.endTime instanceof Date) ||
      isNaN(newEntry.endTime.getTime())
    ) {
      alert("Invalid date values. Please check your input.")
      return
    }

    try {
      setIsLoadingData(true)

      if (selectedEntry) {
        // Update existing entry
        const updatedEntry = await updateTimeEntry(selectedEntry.id, {
          projectId: newEntry.projectId,
          startTime: newEntry.startTime,
          endTime: newEntry.endTime,
          description: newEntry.description || "",
        })

        // Update local state
        setTimeEntries((prev) => prev.map((entry) => (entry.id === selectedEntry.id ? updatedEntry : entry)))
      } else {
        // Create new entry
        const createdEntry = await createTimeEntry({
          projectId: newEntry.projectId,
          startTime: newEntry.startTime,
          endTime: newEntry.endTime,
          description: newEntry.description || "",
        })

        // Add to local state
        setTimeEntries((prev) => [...prev, createdEntry])
      }

      handleCloseModal()
      setTrackingStartTime(null)
    } catch (error) {
      console.error("Error saving time entry:", error)
      alert("Failed to save time entry. Please try again.")
    } finally {
      setIsLoadingData(false)
    }
  }

  const handleDeleteEntry = async () => {
    if (selectedEntry) {
      try {
        setIsLoadingData(true)
        await deleteTimeEntry(selectedEntry.id)

        // Update local state
        setTimeEntries((prev) => prev.filter((entry) => entry.id !== selectedEntry.id))
        handleCloseModal()
      } catch (error) {
        console.error("Error deleting time entry:", error)
        alert("Failed to delete time entry. Please try again.")
      } finally {
        setIsLoadingData(false)
      }
    }
  }

  const handleEditEntry = (entry: TimeEntry) => {
    // Check if entry is older than 24 hours
    const now = new Date()
    const entryDate = new Date(entry.createdAt)
    const hoursDiff = differenceInHours(now, entryDate)

    if (hoursDiff > 24) {
      alert("Entries older than 24 hours cannot be edited.")
      return
    }

    setSelectedEntry(entry)
    setNewEntry({
      projectId: entry.projectId,
      startTime: entry.startTime,
      endTime: entry.endTime,
      description: entry.description,
    })
    setShowModal(true)
  }

  // Project functions
  const handleAddProject = (project: Omit<Project, "id">) => {
    if (project.name.trim() === "") {
      return
    }

    const newProject: Project = {
      id: Math.random().toString(36).substring(2, 9),
      name: project.name,
      color: project.color,
    }

    setProjects((prev) => [...prev, newProject])
    setShowProjectModal(false)
  }

  useEffect(() => {
    // If weekDays is empty after initial load, initialize it
    if (isLoaded && weekDays.length === 0) {
      updateWeekDays(new Date())
    }
  }, [isLoaded, weekDays.length])

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="flex h-[calc(100vh-64px)]">
        {/* Sidebar */}
        <Sidebar
          isAuthenticated={isAuthenticated}
          isTracking={isTracking}
          elapsedTime={elapsedTime}
          projects={projects}
          timeEntries={timeEntries}
          isLoadingData={isLoadingData}
          newEntry={newEntry}
          onDescriptionChange={(description) => setNewEntry({ ...newEntry, description })}
          onProjectChange={(projectId) => setNewEntry({ ...newEntry, projectId })}
          onToggleTracking={toggleTracking}
          onShowProjectModal={() => setShowProjectModal(true)}
          onShowLoginModal={() => setShowLoginModal(true)}
          onEditEntry={handleEditEntry}
        />

        {/* Calendar View */}
        <CalendarView
          weekDays={weekDays}
          timeSlots={timeSlots}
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

      {/* Time Entry Modal */}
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

      {/* New Project Modal */}
      <ProjectFormModal
        isOpen={showProjectModal}
        onClose={() => setShowProjectModal(false)}
        onSave={handleAddProject}
      />

      {/* Login Modal */}
      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  )
}
