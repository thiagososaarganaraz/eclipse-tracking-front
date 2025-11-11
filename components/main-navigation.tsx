"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { BarChart3, Users, DollarSign, Calendar, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface MainNavigationProps {
  isAuthenticated: boolean
}

export function MainNavigation({ isAuthenticated }: MainNavigationProps) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  const navigationItems = [
    {
      name: "Time Tracking",
      href: "/",
      icon: Calendar,
      description: "Track time with calendar view",
    },
    {
      name: "Teams",
      href: "/teams",
      icon: Users,
      description: "Manage team members and availability",
    },
    {
      name: "Billing",
      href: "/billing",
      icon: DollarSign,
      description: "Manage budgets and invoices",
    },
    {
      name: "Analytics",
      href: "/analytics",
      icon: BarChart3,
      description: "View insights and reports",
    },
  ]

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="relative">
      <Button
        variant="ghost"
        className="gap-2 text-gray-700 hover:text-accent hover:bg-gray-50"
        onClick={() => setIsOpen(!isOpen)}
      >
        <BarChart3 className="h-5 w-5" />
        <span className="hidden sm:inline font-medium">Modules</span>
        <ChevronDown className={`h-4 w-4 transition ${isOpen ? "rotate-180" : ""}`} />
      </Button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          <div className="p-2">
            {navigationItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-start gap-3 px-3 py-2 rounded-md transition",
                    isActive ? "bg-accent text-white" : "text-gray-700 hover:bg-gray-100",
                  )}
                >
                  <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-sm">{item.name}</p>
                    <p className={cn("text-xs", isActive ? "text-foreground/80" : "text-gray-600")}>{item.description}</p>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
