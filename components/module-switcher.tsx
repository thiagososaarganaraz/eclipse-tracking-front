"use client"
import { ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"

interface ModuleSwitcherProps {
  currentModule: "tracking" | "teams" | "billing"
  onModuleChange: (module: "tracking" | "teams" | "billing") => void
}

export function ModuleSwitcher({ currentModule, onModuleChange }: ModuleSwitcherProps) {
  const modules = [
    { id: "tracking", label: "Time Tracking", icon: "⏱️" },
    { id: "teams", label: "Teams", icon: "👥" },
    { id: "billing", label: "Billing", icon: "💰" },
  ]

  const current = modules.find((m) => m.id === currentModule)

  return (
    <DropdownMenu>
      <Button variant="ghost" className="gap-2 hover:bg-gray-100">
        <span>{current?.icon}</span>
        <span className="font-medium">{current?.label}</span>
        <ChevronDown className="h-4 w-4 ml-1" />
      </Button>
      <DropdownMenuContent align="start" className="w-48">
        <DropdownMenuLabel>Modules</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {modules.map((module) => (
          <DropdownMenuItem
            key={module.id}
            onClick={() => onModuleChange(module.id as any)}
            className={currentModule === module.id ? "bg-gray-100" : ""}
          >
            <span className="mr-2">{module.icon}</span>
            {module.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
