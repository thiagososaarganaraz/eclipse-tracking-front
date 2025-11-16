"use client"

import { useState, useEffect } from "react"
import { format, addDays, startOfWeek, endOfWeek, eachDayOfInterval } from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Team, Availability } from "@/types"

interface AvailabilityCalendarProps {
  team: Team
  availability: Availability[]
  isLoading: boolean
  onUpdateAvailability: (memberId: string, date: Date, hours: number) => void // Cambiado a hours: number
}

// Cambiamos a colores basados en horas disponibles
const getHoursColor = (hours: number) => {
  if (hours >= 8) return "bg-green-100 text-green-800 border-green-300"
  if (hours >= 4) return "bg-orange-100 text-orange-800 border-orange-300"
  if (hours > 0) return "bg-red-100 text-red-800 border-red-300"
  return "bg-gray-100 text-gray-800 border-gray-300"
}

export function TeamAvailabilityCalendar({
  team,
  availability,
  isLoading,
  onUpdateAvailability,
}: AvailabilityCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [weekDays, setWeekDays] = useState<Date[]>([])

  useEffect(() => {
    const start = startOfWeek(currentDate, { weekStartsOn: 0 })
    const end = endOfWeek(currentDate, { weekStartsOn: 0 })
    const days = eachDayOfInterval({ start, end })
    setWeekDays(days)
  }, [currentDate])

  const getAvailabilityForMember = (memberId: string, date: Date) => {
    return availability.find(
      (a) => a.teamMemberId === memberId && format(new Date(a.date), "yyyy-MM-dd") === format(date, "yyyy-MM-dd"),
    )
  }

  const getNextHours = (currentHours: number): number => {
    const options = [0, 2, 4, 6, 8]
    const currentIndex = options.indexOf(currentHours)
    return options[(currentIndex + 1) % options.length]
  }

  const formatHoursDisplay = (hours: number): string => {
    if (hours === 0) return "Out"
    if (hours === 8) return "Full Day"
    return `${hours}h`
  }

  return (
    <div className="flex flex-col h-full gap-4 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Team Availability</h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setCurrentDate((d) => addDays(d, -7))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium text-gray-600 min-w-48 text-center">
            {format(weekDays[0], "MMM dd")} - {format(weekDays[6], "MMM dd, yyyy")}
          </span>
          <Button variant="outline" size="sm" onClick={() => setCurrentDate((d) => addDays(d, 7))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 overflow-x-auto">
        <div className="min-w-full border border-gray-200 rounded-lg">
          {/* Days Header */}
          <div className="grid gap-0 border-b border-gray-200" style={{ gridTemplateColumns: `150px repeat(7, 1fr)` }}>
            <div className="p-3 font-semibold text-gray-900 bg-gray-50 border-r border-gray-200">Team Member</div>
            {weekDays.map((day) => (
              <div key={day.toISOString()} className="p-3 text-center border-r border-gray-200 bg-gray-50">
                <p className="text-sm font-semibold text-gray-900">{format(day, "EEE")}</p>
                <p className="text-xs text-gray-600">{format(day, "MMM dd")}</p>
              </div>
            ))}
          </div>

          {/* Members Rows */}
          <div>
            {isLoading ? (
              <div className="p-6 text-center text-gray-500">Loading availability...</div>
            ) : team.members?.length === 0 ? (
              <div className="p-6 text-center text-gray-500">No team members</div>
            ) : (
              team.members?.map((member) => (
                <div
                  key={member.id}
                  className="grid gap-0 border-b border-gray-200"
                  style={{ gridTemplateColumns: `150px repeat(7, 1fr)` }}
                >
                  <div className="p-3 font-medium text-gray-900 bg-gray-50 border-r border-gray-200">
                    <p className="truncate">{member.name}</p>
                    <p className="text-xs text-gray-500 truncate">{member.email}</p>
                  </div>
                  {weekDays.map((day) => {
                    const avail = getAvailabilityForMember(member.id, day)
                    const currentHours = avail?.hours || 0
                    
                    return (
                      <div
                        key={day.toISOString()}
                        className="p-3 border-r border-gray-200 flex items-center justify-center"
                      >
                        <button
                          onClick={() => {
                            const nextHours = getNextHours(currentHours)
                            onUpdateAvailability(member.id, day, nextHours)
                          }}
                          className={`px-2 py-1 text-xs font-medium rounded border-2 transition ${getHoursColor(currentHours)}`}
                        >
                          {formatHoursDisplay(currentHours)}
                        </button>
                      </div>
                    )
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-4 text-xs">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-green-100 border border-green-300"></div>
          <span>Full Day (8h)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-orange-100 border border-orange-300"></div>
          <span>Half Day (4-6h)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-red-100 border border-red-300"></div>
          <span>Limited (2h)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-gray-100 border border-gray-300"></div>
          <span>Out (0h)</span>
        </div>
      </div>
    </div>
  )
}