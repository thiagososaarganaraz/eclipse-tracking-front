"use client"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth"

export function LandingHero() {
  const { loginWithGoogle } = useAuth()

  return (
    <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="max-w-7xl mx-auto text-center">
        <div className="animate-fade-in-up">
          <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6">
            Eclipse
            <span className="text-toggl-red"> Tracking</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
            La plataforma todo en uno para gestionar tu tiempo, equipos y proyectos. 
            Potencia tu productividad con herramientas inteligentes de seguimiento.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Button 
              onClick={loginWithGoogle}
              size="lg" 
              className="bg-toggl-red hover:bg-toggl-red/90 text-white px-8 py-3 text-lg"
            >
              Comenzar Gratis
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="border-gray-300 text-gray-700 px-8 py-3 text-lg"
            >
              Ver Demo
            </Button>
          </div>
        </div>

        {/* Hero Image/Illustration */}
        <div className="relative max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {/* Calendar Preview */}
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <div className="text-sm font-medium text-blue-900">Calendar View</div>
                </div>
                <div className="space-y-2">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex gap-2">
                      {[1, 2, 3, 4, 5, 6, 7].map(j => (
                        <div key={j} className="flex-1 h-4 bg-blue-200 rounded"></div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              {/* Time Tracking Preview */}
              <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <div className="text-sm font-medium text-green-900">Time Tracking</div>
                </div>
                <div className="space-y-2">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-4 bg-green-200 rounded"></div>
                  ))}
                </div>
              </div>

              {/* Analytics Preview */}
              <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                  <div className="text-sm font-medium text-purple-900">Analytics</div>
                </div>
                <div className="space-y-2">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-4 bg-purple-200 rounded" style={{ width: `${60 + i * 10}%` }}></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}