"use client"

import { format, isSameDay } from "date-fns"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { TimeEntry, Project } from "@/types"

interface CalendarGridProps {
  weekDays: Date[]
  timeSlots: number[]
  timeEntries: TimeEntry[]
  projects: Project[]
  isAuthenticated: boolean
  isLoadingData: boolean
  isSelecting: boolean
  selectionStart: { day: number; hour: number } | null
  selectionEnd: { day: number; hour: number } | null
  onCellMouseDown: (day: number, hour: number) => void
  onCellMouseMove: (day: number, hour: number) => void
  onCellMouseUp: () => void
  onEditEntry: (entry: TimeEntry) => void
  onShowLoginModal: () => void
}

export function CalendarGrid({
  weekDays,
  timeSlots,
  timeEntries,
  projects,
  isAuthenticated,
  isLoadingData,
  isSelecting,
  selectionStart,
  selectionEnd,
  onCellMouseDown,
  onCellMouseMove,
  onCellMouseUp,
  onEditEntry,
  onShowLoginModal,
}: CalendarGridProps) {
  // Helper function to get project by ID
  const getProjectById = (id: string) => {
    return projects.find((project) => project.id === id) || projects[0]
  }

  // Helper function to check if a cell is in the current selection
  const isCellInSelection = (dayIndex: number, hourIndex: number) => {
    if (!isSelecting || !selectionStart || !selectionEnd) return false

    const minDay = Math.min(selectionStart.day, selectionEnd.day)
    const maxDay = Math.max(selectionStart.day, selectionEnd.day)
    const minHour = Math.min(selectionStart.hour, selectionEnd.hour)
    const maxHour = Math.max(selectionStart.hour, selectionEnd.hour)

    return dayIndex >= minDay && dayIndex <= maxDay && hourIndex >= minHour && hourIndex <= maxHour
  }

  // Helper function to calculate position and height for time entries
  const calculateEntryStyle = (startTime: Date, endTime: Date, dayIndex: number) => {
    const startHour = startTime.getHours() + startTime.getMinutes() / 60
    const endHour = endTime.getHours() + endTime.getMinutes() / 60

    // CORREGIDO: Usar las horas reales sin ajuste
    const top = startHour * 80 // 80px per hour
    const height = (endHour - startHour) * 80

    return {
      top: `${top}px`,
      height: `${height}px`,
      left: "4px",
      right: "4px",
    }
  }

  // Helper function to create date from day and hour selection
  const createDateFromSelection = (dayIndex: number, hourIndex: number): Date => {
    if (dayIndex >= weekDays.length) return new Date()
    
    const baseDate = new Date(weekDays[dayIndex])
    // CORREGIDO: Usar el hourIndex directamente sin offset
    baseDate.setHours(hourIndex, 0, 0, 0)
    return baseDate
  }

  // Helper function to check if an entry can be edited (not older than 24 hours)
  const canEditEntry = (entry: TimeEntry) => {
    const now = new Date()
    const entryDate = new Date(entry.createdAt)
    const hoursDiff = Math.abs(now.getTime() - entryDate.getTime()) / 36e5 // Convert ms to hours
    return hoursDiff <= 24
  }

  // CORREGIDO: Función para formatear hora en etiquetas
  const formatTimeLabel = (hour: number): string => {
    const ampm = hour < 12 ? "AM" : "PM"
    let displayHour = hour % 12
    if (displayHour === 0) displayHour = 12
    return `${displayHour.toString().padStart(2, '0')}:00 ${ampm}`
  }

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-white rounded-lg border border-gray-200 shadow-sm">
        <h3 className="text-xl font-medium text-gray-800 mb-4">Login to View Your Calendar</h3>
        <p className="text-gray-600 mb-6 max-w-md text-center">
          Track your time, manage projects, and boost your productivity with Eclipse Tracking.
        </p>
        <Button onClick={onShowLoginModal} className="bg-accent hover:bg-accent/90">
          Login to Get Started
        </Button>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm h-full">
      {isLoadingData && (
        <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10 rounded-lg">
          <div className="flex flex-col items-center">
            <Loader2 className="h-8 w-8 animate-spin text-toggl-red mb-2" />
            <span className="text-gray-600">Loading data...</span>
          </div>
        </div>
      )}

      {/* Week Header */}
      <div className="grid grid-cols-8 border-b border-gray-200">
        <div className="p-2 text-center text-gray-400 text-xs"></div>
        {weekDays.length > 0
          ? weekDays.map((day, i) => {
              // Validate each day before formatting
              const isValidDay = day instanceof Date && !isNaN(day.getTime())
              return (
                <div key={i} className="p-2 text-center border-l border-gray-200">
                  <div className="text-xs text-gray-500 font-medium">
                    {isValidDay ? format(day, "EEE").toUpperCase() : "---"}
                  </div>
                  <div
                    className={cn(
                      "text-lg font-medium mt-1",
                      isValidDay && isSameDay(day, new Date())
                        ? "bg-accent text-white rounded-full w-8 h-8 flex items-center justify-center mx-auto"
                        : "text-gray-800",
                    )}
                  >
                    {isValidDay ? format(day, "d") : "--"}
                  </div>
                </div>
              )
            })
          : // Render empty placeholders if weekDays is empty
            Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="p-2 text-center border-l border-gray-200">
                <div className="text-xs text-gray-500 font-medium">-</div>
                <div className="text-lg font-medium mt-1 text-gray-800">-</div>
              </div>
            ))}
      </div>

      {/* Time Grid */}
      <div className="grid grid-cols-8">
        {/* Time Labels */}
        <div className="text-gray-500">
          {timeSlots.map((hour, i) => (
            <div key={i} className="h-20 border-b border-gray-100 pr-2 text-right text-xs">
              {formatTimeLabel(hour)}
            </div>
          ))}
        </div>

        {/* Days Columns */}
        {Array.from({ length: 7 }).map((_, dayIndex) => (
          <div key={dayIndex} className="border-l border-gray-200 relative">
            {timeSlots.map((hour, hourIndex) => (
              <div
                key={hourIndex}
                className={cn(
                  "h-20 border-b border-gray-100 calendar-grid-cell",
                  isCellInSelection(dayIndex, hourIndex) ? "selecting" : "",
                )}
                onMouseDown={() => onCellMouseDown(dayIndex, hourIndex)}
                onMouseMove={() => onCellMouseMove(dayIndex, hourIndex)}
                onMouseUp={onCellMouseUp}
              ></div>
            ))}

            {/* Time Entries */}
            {timeEntries
              .filter((entry) => {
                // Validate dates before comparison
                if (
                  !(entry?.startTime instanceof Date) ||
                  isNaN(entry?.startTime.getTime()) ||
                  dayIndex >= weekDays.length ||
                  !(weekDays[dayIndex] instanceof Date)
                ) {
                  return false
                }
                try {
                  return isSameDay(entry?.startTime, weekDays[dayIndex])
                } catch (error) {
                  console.error("Error comparing dates:", error)
                  return false
                }
              })
              .map((entry, i) => {
                const project = getProjectById(entry?.projectId)

                // Validate dates before calculating style
                if (
                  !(entry?.startTime instanceof Date) ||
                  isNaN(entry?.startTime.getTime()) ||
                  !(entry?.endTime instanceof Date) ||
                  isNaN(entry?.endTime.getTime())
                ) {
                  return null // Skip invalid entries
                }

                const entryStyle = calculateEntryStyle(entry?.startTime, entry?.endTime, dayIndex)
                const isEditable = canEditEntry(entry)

                return (
                  <div
                    key={i}
                    className={cn(
                      "absolute rounded-md p-2 text-red text-xs shadow-sm time-entry",
                      isEditable ? "cursor-pointer" : "cursor-not-allowed opacity-80",
                    )}
                    style={{
                      ...entryStyle,
                      backgroundColor: project?.color || "#cf2e2e",
                    }}
                    onClick={() => isEditable && onEditEntry(entry)}
                  >
                    <div className="font-large text-white font-bold">{project?.name || "Unknown Project"}</div>
                    <div className="mt-1 text-white/75">{entry?.description || "No description"}</div>
                    <div className="mt-1 text-white/80 text-[10px]">
                      {format(entry?.startTime, "h:mm a")} - {format(entry?.endTime, "h:mm a")}
                    </div>
                  </div>
                )
              })}
          </div>
        ))}
      </div>
    </div>
  )
}