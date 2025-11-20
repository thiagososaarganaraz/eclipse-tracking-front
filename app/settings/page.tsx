import { MainNavigation } from "@/components/main-navigation"

export default function SettingsPage() {
  return (
    <div>
      <MainNavigation isAuthenticated={true} />
      <main className="p-6">
        <h1 className="text-3xl font-bold mb-6">Settings</h1>
        <p className="text-gray-600">Configure application settings</p>
      </main>
    </div>
  )
}
