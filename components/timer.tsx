"use client"
import { Play, Square, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Project } from "@/types"

interface TimerProps {
  isAuthenticated: boolean
  isTracking: boolean
  elapsedTime: string
  projects: Project[]
  description: string
  selectedProjectId: string
  onDescriptionChange: (description: string) => void
  onProjectChange: (projectId: string) => void
  onToggleTracking: () => void
  onShowProjectModal: () => void
  onShowLoginModal: () => void
}

export function Timer({
  isAuthenticated,
  isTracking,
  elapsedTime,
  projects,
  description,
  selectedProjectId,
  onDescriptionChange,
  onProjectChange,
  onToggleTracking,
  onShowProjectModal,
  onShowLoginModal,
}: TimerProps) {
  return (
    <div className="mb-6 bg-white rounded-lg p-4 shadow-sm border border-gray-100">
      <div className="mb-3">
        <Select value={selectedProjectId} onValueChange={onProjectChange} disabled={!isAuthenticated}>
          <SelectTrigger className="w-full border-gray-200">
            <SelectValue placeholder="Select a project" />
          </SelectTrigger>
          <SelectContent>
            {projects.map((project) => (
              <SelectItem key={project.id} value={project.id}>
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-sm mr-2" style={{ backgroundColor: project.color }}></div>
                  {project.name}
                </div>
              </SelectItem>
            ))}
            <div className="px-2 py-1.5 border-t border-gray-100 mt-1">
              <Button
                variant="ghost"
                className="w-full justify-start text-sm text-gray-600 hover:text-toggl-red"
                onClick={onShowProjectModal}
                disabled={!isAuthenticated}
              >
                <Plus className="h-4 w-4 mr-2" />
                Create new project
              </Button>
            </div>
          </SelectContent>
        </Select>
      </div>

      <Input
        type="text"
        placeholder={isAuthenticated ? "What are you working on?" : "Login to start tracking"}
        className="mb-3 border-gray-200"
        value={isTracking ? description : ""}
        onChange={(e) => onDescriptionChange(e.target.value)}
        disabled={!isTracking || !isAuthenticated}
      />

      <div className="flex items-center justify-between">
        <div className="text-2xl font-mono font-bold text-gray-800">{elapsedTime}</div>
        <Button
          onClick={onToggleTracking}
          className={`rounded-full w-12 h-12 p-0 ${isTracking ? "bg-toggl-red animate-pulse-red" : "bg-toggl-red hover:bg-toggl-red/90"}`}
        >
          {isTracking ? <Square className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
        </Button>
      </div>
    </div>
  )
}
