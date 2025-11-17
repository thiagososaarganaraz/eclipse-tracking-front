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
        </div>
        <UserMenu />
      </div>
    </header>
  )
}
