"use client"

import { format } from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

interface CalendarHeaderProps {
  weekDays: Date[]
  onPreviousWeek: () => void
  onNextWeek: () => void
  onToday: () => void
}

export function CalendarHeader({ weekDays, onPreviousWeek, onNextWeek, onToday }: CalendarHeaderProps) {
  return (
    <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
      <div className="flex items-center gap-4">
        <Button onClick={onToday} variant="outline" className="border-gray-200 text-gray-800">
          Today
        </Button>
        <div className="flex">
          <Button
            onClick={onPreviousWeek}
            variant="ghost"
            className="p-2 text-gray-500 hover:text-gray-800 rounded-l-md"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <Button onClick={onNextWeek} variant="ghost" className="p-2 text-gray-500 hover:text-gray-800 rounded-r-md">
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
        <h2 className="text-xl font-semibold text-gray-800">
          {weekDays.length > 0 ? (
            <>
              {format(weekDays[0], "MMMM d")} - {format(weekDays[6], "MMMM d, yyyy")}
            </>
          ) : (
            "This Week"
          )}
        </h2>
      </div>

      <div className="flex items-center gap-2 rounded-md p-1 border border-gray-200">
        <Button variant="ghost" className="px-3 py-1 rounded text-gray-600 text-sm">
          Day
        </Button>
        <Button variant="default" className="px-3 py-1 rounded text-white text-sm bg-toggl-red hover:bg-toggl-red/90">
          Week
        </Button>
        <Button variant="ghost" className="px-3 py-1 rounded text-gray-600 text-sm">
          Month
        </Button>
      </div>
    </div>
  )
}
