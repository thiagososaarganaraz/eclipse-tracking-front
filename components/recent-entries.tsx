"use client"

import { format, differenceInMinutes } from "date-fns"
import { Loader2 } from "lucide-react"
import type { TimeEntry, Project } from "@/types"

interface RecentEntriesProps {
  timeEntries: TimeEntry[]
  projects: Project[]
  isAuthenticated: boolean
  isLoading: boolean
  onEditEntry: (entry: TimeEntry) => void
}

// Función helper para formateo seguro
const safeFormat = (date: any, formatStr: string): string => {
  if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
    return 'Invalid date';
  }
  return format(date, formatStr);
};

export function RecentEntries({ timeEntries, projects, isAuthenticated, isLoading, onEditEntry }: RecentEntriesProps) {
  // Helper function to get project by ID
  const getProjectById = (id: string) => {
    return projects.find((project) => project.id === id) || projects[0]
  }

  return (
    <div className="flex-1 overflow-auto">
      <h3 className="text-gray-800 font-medium mb-3">Recent Entries</h3>

      {isLoading ? (
        <div className="flex justify-center py-4">
          <Loader2 className="h-6 w-6 animate-spin text-toggl-red" />
        </div>
      ) : (
        <div className="space-y-2">
          {timeEntries.length > 0 ? (
            timeEntries.slice(0, 5).map((entry) => {
              const project = getProjectById(entry?.projectId)
              const duration = differenceInMinutes(entry?.endTime, entry?.startTime)
              const hours = Math.floor(duration / 60)
              const minutes = duration % 60

              return (
                <div
                  key={entry?.id}
                  className="p-2 bg-white rounded-md border border-gray-100 hover:border-gray-300 cursor-pointer"
                  onClick={() => onEditEntry(entry)}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: project?.color || "#cf2e2e" }}
                    ></div>
                    <span className="text-sm font-medium text-gray-800">{project?.name || "Unknown Project"}</span>
                  </div>
                  <div className="text-xs text-gray-500 mb-1">{entry?.description || "No description"}</div>
                  <div className="flex justify-between items-center">
                    <div className="text-xs text-gray-400">
                      {safeFormat(entry?.startTime, "h:mm a")} - {safeFormat(entry?.endTime, "h:mm a")}
                    </div>
                    <div className="text-xs font-medium text-gray-700">
                      {hours > 0 ? `${hours}h ` : ""}
                      {minutes}m
                    </div>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="text-center py-2 text-gray-500 text-sm">
              {isAuthenticated ? "No time entries found for this week." : "Login to view your time entries"}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
