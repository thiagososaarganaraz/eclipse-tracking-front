import { MainNavigation } from "@/components/main-navigation"

export default function TimeEntriesPage() {
  return (
    <div>
      <MainNavigation isAuthenticated={true} />
      <main className="p-6">
        <h1 className="text-3xl font-bold mb-6">Time Entries</h1>
        <p className="text-gray-600">View all time entries</p>
      </main>
    </div>
  )
}
