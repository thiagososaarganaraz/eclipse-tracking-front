import { MainNavigation } from "@/components/main-navigation"

export default function ProfilePage() {
  return (
    <div>
      <MainNavigation isAuthenticated={true} />
      <main className="p-6">
        <h1 className="text-3xl font-bold mb-6">Profile</h1>
        <p className="text-gray-600">Manage your profile settings</p>
      </main>
    </div>
  )
}
