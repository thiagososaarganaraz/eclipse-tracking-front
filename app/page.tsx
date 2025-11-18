// app/page.tsx - Nueva landing page
"use client"

import { LandingHero } from "@/components/landing-hero"
import { FeaturesSection } from "@/components/features-section"
import { PricingSection } from "@/components/pricing-section"
import { Footer } from "@/components/footer"
import { LoginModal } from "@/components/login-modal" // Asegúrate de importar el modal
import { useAuth } from "@/lib/auth"
import { useEffect, useState } from "react" // Agrega useState
import { useRouter } from "next/navigation"

export default function HomePage() {
  const { isAuthenticated } = useAuth()
  const router = useRouter()
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false) // Estado para el modal

  useEffect(() => {
    if (isAuthenticated) {
      router.push("/dashboard")
    }

  }, [isAuthenticated, router])

  if (isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-toggl-red mx-auto mb-4"></div>
          <p className="text-gray-600">Redirigiendo al dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Pasa la función para abrir el modal al LandingHero */}
      <LandingHero onOpenLogin={() => setIsLoginModalOpen(true)} />
      <FeaturesSection />
      <PricingSection />
      <Footer />
      {/* Modal de login */}
      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
      />
    </div>
  )
}