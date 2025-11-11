"use client"

import { CalendarHeader } from "@/components/calendar-header"
import { CalendarGrid } from "@/components/calendar-grid"
import type { TimeEntry, Project } from "@/types"

interface CalendarViewProps {
  weekDays: Date[]
  timeSlots: number[]
  timeEntries: TimeEntry[]
  projects: Project[]
  isAuthenticated: boolean
  isLoadingData: boolean
  isSelecting: boolean
  selectionStart: { day: number; hour: number } | null
  selectionEnd: { day: number; hour: number } | null
  onPreviousWeek: () => void
  onNextWeek: () => void
  onToday: () => void
  onCellMouseDown: (day: number, hour: number) => void
  onCellMouseMove: (day: number, hour: number) => void
  onCellMouseUp: () => void
  onEditEntry: (entry: TimeEntry) => void
  onShowLoginModal: () => void
}

export function CalendarView({
  weekDays,
  timeSlots,
  timeEntries,
  projects,
  isAuthenticated,
  isLoadingData,
  isSelecting,
  selectionStart,
  selectionEnd,
  onPreviousWeek,
  onNextWeek,
  onToday,
  onCellMouseDown,
  onCellMouseMove,
  onCellMouseUp,
  onEditEntry,
  onShowLoginModal,
}: CalendarViewProps) {
  return (
    <div className="flex-1 flex flex-col animate-fade-in" style={{ animationDelay: "0.6s" }}>
      <CalendarHeader weekDays={weekDays} onPreviousWeek={onPreviousWeek} onNextWeek={onNextWeek} onToday={onToday} />

      <div className="flex-1 flex flex-col p-4 bg-toggl-gray">
        <CalendarGrid
          weekDays={weekDays}
          timeSlots={timeSlots}
          timeEntries={timeEntries}
          projects={projects}
          isAuthenticated={isAuthenticated}
          isLoadingData={isLoadingData}
          isSelecting={isSelecting}
          selectionStart={selectionStart}
          selectionEnd={selectionEnd}
          onCellMouseDown={onCellMouseDown}
          onCellMouseMove={onCellMouseMove}
          onCellMouseUp={onCellMouseUp}
          onEditEntry={onEditEntry}
          onShowLoginModal={onShowLoginModal}
        />
      </div>
    </div>
  )
}
