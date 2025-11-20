"use client"

import { TimeEntry, Project } from "@/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { format, differenceInHours } from "date-fns"
import { es } from "date-fns/locale"
import { Trash2, Edit2, CheckCircle, XCircle } from "lucide-react"

interface TimeEntryTableProps {
  entries: TimeEntry[]
  projects: Project[]
  isLoading: boolean
  onEdit: (entry: TimeEntry) => void
  onDelete: (id: string) => void
  onApprove?: (id: string) => void
  onReject?: (id: string) => void
}

export function TimeEntryTable({
  entries,
  projects,
  isLoading,
  onEdit,
  onDelete,
  onApprove,
  onReject,
}: TimeEntryTableProps) {
  const getProjectName = (projectId: string) => {
    return projects.find((p) => p.id === projectId)?.name || "Proyecto desconocido"
  }

  const getProjectColor = (projectId: string) => {
    return projects.find((p) => p.id === projectId)?.color || "#6b7280"
  }

  const formatHours = (startTime: Date, endTime: Date) => {
    const hours = differenceInHours(endTime, startTime)
    const minutes = Math.round((differenceInHours(endTime, startTime, { roundingMethod: "floor" }) - hours) * 60)
    return `${hours}h ${minutes}m`
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
        <div className="text-gray-400 mb-4">
          <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No hay entradas de tiempo</h3>
        <p className="text-gray-600">Comienza registrando tu primer tiempo trabajado.</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Fecha
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Proyecto
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Tarea
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Horas
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Facturable
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {entries.map((entry) => (
              <tr key={entry.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {format(new Date(entry.startTime), "dd MMM yyyy", { locale: es })}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: getProjectColor(entry.projectId) }}
                    ></div>
                    <span className="text-sm font-medium text-gray-900">
                      {getProjectName(entry.projectId)}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                  {entry.description || "-"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm font-medium text-gray-900">
                    {formatHours(new Date(entry.startTime), new Date(entry.endTime))}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Badge variant={entry.billable ? "default" : "secondary"}>
                    {entry.billable ? "Facturable" : "No facturable"}
                  </Badge>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(entry)}
                      className="text-blue-600 hover:text-blue-900 hover:bg-blue-50"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(entry.id)}
                      className="text-red-600 hover:text-red-900 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                    {onApprove && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onApprove(entry.id)}
                        className="text-green-600 hover:text-green-900 hover:bg-green-50"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </Button>
                    )}
                    {onReject && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onReject(entry.id)}
                        className="text-orange-600 hover:text-orange-900 hover:bg-orange-50"
                      >
                        <XCircle className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
