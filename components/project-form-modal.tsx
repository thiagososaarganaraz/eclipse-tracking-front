"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Project } from "@/types"

interface ProjectFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (project: Omit<Project, "id">) => void
}

export function ProjectFormModal({ isOpen, onClose, onSave }: ProjectFormModalProps) {
  const [newProject, setNewProject] = useState<Omit<Project, "id">>({
    name: "",
    color: "#cf2e2e",
    billable: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  const handleSave = () => {
    if (newProject.name.trim() === "") {
      return
    }
    onSave(newProject)
    setNewProject({ name: "", color: "#cf2e2e", billable: false, createdAt: new Date(), updatedAt: new Date() })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Project</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="project-name">Project Name</Label>
            <Input
              id="project-name"
              placeholder="Enter project name"
              value={newProject.name}
              onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="project-color">Project Color</Label>
            <div className="flex flex-wrap gap-2">
              {[
                "#cf2e2e",
                "#e67e22",
                "#f1c40f",
                "#2ecc71",
                "#3498db",
                "#9b59b6",
                "#34495e",
                "#1abc9c",
                "#e74c3c",
                "#d35400",
                "#c0392b",
                "#16a085",
              ].map((color) => (
                <button
                  key={color}
                  className={`w-8 h-8 rounded-full ${newProject.color === color ? "ring-2 ring-offset-2 ring-gray-400" : ""}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setNewProject({ ...newProject, color })}
                />
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} className="bg-accent hover:bg-accent/90">
            Create Project
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
