import { MainNavigation } from "@/components/main-navigation"

export default function TeamAvailabilityPage() {
  return (
    <div>
      <MainNavigation isAuthenticated={true} />
      <main className="p-6">
        <h1 className="text-3xl font-bold mb-6">Team Availability</h1>
        <p className="text-gray-600">View team availability calendar</p>
      </main>
    </div>
  )
}
