"use client"

import { Timer } from "@/components/timer"
import { ProjectList } from "@/components/project-list"
import { RecentEntries } from "@/components/recent-entries"
import type { TimeEntry, Project } from "@/types"

interface SidebarProps {
  isAuthenticated: boolean
  isTracking: boolean
  elapsedTime: string
  projects: Project[]
  timeEntries: TimeEntry[]
  isLoadingData: boolean
  newEntry: Partial<TimeEntry>
  onDescriptionChange: (description: string) => void
  onProjectChange: (projectId: string) => void
  onToggleTracking: () => void
  onShowProjectModal: () => void
  onShowLoginModal: () => void
  onEditEntry: (entry: TimeEntry) => void
}

export function Sidebar({
  isAuthenticated,
  isTracking,
  elapsedTime,
  projects,
  timeEntries,
  isLoadingData,
  newEntry,
  onDescriptionChange,
  onProjectChange,
  onToggleTracking,
  onShowProjectModal,
  onShowLoginModal,
  onEditEntry,
}: SidebarProps) {
  return (
    <div
      className="w-64 h-full bg-toggl-lightgray p-4 border-r border-gray-200 animate-fade-in"
      style={{ animationDelay: "0.4s" }}
    >
      <div className="flex flex-col h-full">
        {/* Timer Section */}
        <Timer
          isAuthenticated={isAuthenticated}
          isTracking={isTracking}
          elapsedTime={elapsedTime}
          projects={projects}
          description={newEntry.description || ""}
          selectedProjectId={newEntry.projectId || ""}
          onDescriptionChange={onDescriptionChange}
          onProjectChange={onProjectChange}
          onToggleTracking={onToggleTracking}
          onShowProjectModal={onShowProjectModal}
          onShowLoginModal={onShowLoginModal}
        />

        {/* Projects Section */}
        <ProjectList
          projects={projects}
          isAuthenticated={isAuthenticated}
          isLoading={isLoadingData}
          onAddProject={() => (isAuthenticated ? onShowProjectModal() : onShowLoginModal())}
        />

        {/* Recent Entries */}
        <RecentEntries
          timeEntries={timeEntries}
          projects={projects}
          isAuthenticated={isAuthenticated}
          isLoading={isLoadingData}
          onEditEntry={onEditEntry}
        />
      </div>
    </div>
  )
}
