"use client"

import { format, differenceInMinutes, addDays } from "date-fns"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Trash2, Loader2 } from "lucide-react"
import type { TimeEntry, Project } from "@/types"

interface TimeEntryModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: () => void
  onDelete: () => void
  selectedEntry: TimeEntry | null
  newEntry: Partial<TimeEntry>
  projects: Project[]
  isLoading: boolean
  onEntryChange: (entry: Partial<TimeEntry>) => void
}

export function TimeEntryModal({
  isOpen,
  onClose,
  onSave,
  onDelete,
  selectedEntry,
  newEntry,
  projects,
  isLoading,
  onEntryChange,
}: TimeEntryModalProps) {
  // Helper function to format time for display
  const formatTimeForInput = (date: Date) => {
    if (!(date instanceof Date) || isNaN(date.getTime())) {
      return ""
    }
    return `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`
  }

  // Helper function to parse time input
  const parseTimeInput = (timeString: string, baseDate: Date) => {
    try {
      if (!timeString || !baseDate || !(baseDate instanceof Date) || isNaN(baseDate.getTime())) {
        return new Date()
      }

      const [hours, minutes] = timeString.split(":").map(Number)
      if (isNaN(hours) || isNaN(minutes)) {
        return new Date(baseDate)
      }

      const newDate = new Date(baseDate)
      newDate.setHours(hours, minutes, 0, 0)
      return newDate
    } catch (error) {
      console.error("Error parsing time input:", error)
      return new Date()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{selectedEntry ? "Edit Time Entry" : "New Time Entry"}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="project">Project</Label>
            <Select
              value={newEntry?.projectId}
              onValueChange={(value) => onEntryChange({ ...newEntry, projectId: value })}
            >
              <SelectTrigger id="project" className="w-full">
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
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="What did you work on?"
              value={newEntry?.description || ""}
              onChange={(e) => onEntryChange({ ...newEntry, description: e.target.value })}
              className="resize-none"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="start-time">Start Time</Label>
              <div className="flex gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {newEntry?.startTime ? format(newEntry?.startTime, "MMM d, yyyy") : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    {/* Calendar would go here - simplified for this example */}
                    <div className="p-3">
                      <div className="space-y-1">
                        {[0, 1, 2, 3, 4].map((offset) => {
                          const date = addDays(new Date(), -offset)
                          return (
                            <Button
                              key={offset}
                              variant="ghost"
                              className="w-full justify-start"
                              onClick={() => {
                                const newDate = new Date(date)
                                newDate.setHours(
                                  newEntry?.startTime?.getHours() || new Date().getHours(),
                                  newEntry?.startTime?.getMinutes() || 0,
                                  0,
                                  0,
                                )
                                onEntryChange({ ...newEntry, startTime: newDate })
                              }}
                            >
                              {format(date, "EEEE, MMMM d")}
                            </Button>
                          )
                        })}
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
              <Input
                id="start-time"
                type="time"
                value={newEntry?.startTime ? formatTimeForInput(newEntry?.startTime) : ""}
                onChange={(e) => {
                  if (newEntry?.startTime) {
                    onEntryChange({
                      ...newEntry,
                      startTime: parseTimeInput(e.target.value, newEntry?.startTime),
                    })
                  }
                }}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="end-time">End Time</Label>
              <div className="flex gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {newEntry?.endTime ? format(newEntry?.endTime, "MMM d, yyyy") : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    {/* Calendar would go here - simplified for this example */}
                    <div className="p-3">
                      <div className="space-y-1">
                        {[0, 1, 2, 3, 4].map((offset) => {
                          const date = addDays(new Date(), -offset)
                          return (
                            <Button
                              key={offset}
                              variant="ghost"
                              className="w-full justify-start"
                              onClick={() => {
                                const newDate = new Date(date)
                                newDate.setHours(
                                  newEntry?.endTime?.getHours() || new Date().getHours(),
                                  newEntry?.endTime?.getMinutes() || 0,
                                  0,
                                  0,
                                )
                                onEntryChange({ ...newEntry, endTime: newDate })
                              }}
                            >
                              {format(date, "EEEE, MMMM d")}
                            </Button>
                          )
                        })}
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
              <Input
                id="end-time"
                type="time"
                value={newEntry?.endTime ? formatTimeForInput(newEntry?.endTime) : ""}
                onChange={(e) => {
                  if (newEntry?.endTime) {
                    onEntryChange({
                      ...newEntry,
                      endTime: parseTimeInput(e.target.value, newEntry?.endTime),
                    })
                  }
                }}
              />
            </div>
          </div>

          {newEntry?.startTime && newEntry?.endTime && (
            <div className="text-sm text-gray-500">
              Duration: {(() => {
                if (!newEntry?.startTime || !newEntry?.endTime) return "0h 0m"

                try {
                  if (
                    !(newEntry?.startTime instanceof Date) ||
                    isNaN(newEntry?.startTime.getTime()) ||
                    !(newEntry?.endTime instanceof Date) ||
                    isNaN(newEntry?.endTime.getTime())
                  ) {
                    return "0h 0m"
                  }

                  const duration = differenceInMinutes(newEntry?.endTime, newEntry?.startTime)
                  const hours = Math.floor(duration / 60)
                  const minutes = duration % 60
                  return `${hours > 0 ? `${hours}h ` : ""}${minutes}m`
                } catch (error) {
                  console.error("Error calculating duration:", error)
                  return "0h 0m"
                }
              })()}
            </div>
          )}
        </div>

        <DialogFooter className="flex justify-between sm:justify-between">
          <div>
            {selectedEntry && (
              <Button
                variant="outline"
                className="text-red-500 hover:text-red-600 hover:bg-red-50"
                onClick={onDelete}
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Trash2 className="h-4 w-4 mr-2" />}
                Delete
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button onClick={onSave} className="bg-accent hover:bg-accent/90" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save"
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
