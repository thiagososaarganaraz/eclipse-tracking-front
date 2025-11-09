"use client"

import { Plus, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Project } from "@/types"

interface ProjectListProps {
  projects: Project[]
  isAuthenticated: boolean
  isLoading: boolean
  onAddProject: () => void
}

export function ProjectList({ projects, isAuthenticated, isLoading, onAddProject }: ProjectListProps) {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-gray-800 font-medium">Projects</h3>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={onAddProject}>
          <Plus className="h-4 w-4 text-gray-500" />
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-4">
          <Loader2 className="h-6 w-6 animate-spin text-toggl-red" />
        </div>
      ) : (
        <div className="space-y-2">
          {projects.length > 0 ? (
            projects.map((project) => (
              <div key={project.id} className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded-md cursor-pointer">
                <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: project.color }}></div>
                <span className="text-gray-800 text-sm">{project.name}</span>
              </div>
            ))
          ) : (
            <div className="text-center py-2 text-gray-500 text-sm">
              {isAuthenticated ? "No projects found. Create one to get started." : "Login to view your projects"}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
