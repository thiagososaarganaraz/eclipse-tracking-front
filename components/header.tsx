"use client"

import { Search, Settings, Menu } from "lucide-react"
import { UserMenu } from "@/components/user-menu"
import { MainNavigation } from "@/components/main-navigation"
import { useAuth } from "@/lib/auth"
import { useRouter } from "next/navigation"

export function Header() {
  const { isAuthenticated } = useAuth()
  const router = useRouter()

  return (
    <header
      className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white animate-fade-in"
      style={{ animationDelay: "0.2s" }}
    >
      <div className="flex items-center gap-4">
        <MainNavigation isAuthenticated={isAuthenticated} />
        <span 
          onClick={() => router.push(isAuthenticated ? "/dashboard" : "/")}
          className="text-2xl font-bold text-toggl-red cursor-pointer"
        >
          Eclipse Tracking
        </span>
        <div className="ml-4">
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search"
            className="rounded-full bg-gray-100 pl-10 pr-4 py-2 text-gray-800 placeholder:text-gray-400 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-toggl-red/30"
          />
        </div>
        <Settings className="h-6 w-6 text-gray-500" />
        <UserMenu />
      </div>
    </header>
  )
}
