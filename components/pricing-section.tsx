"use client"

import { Button } from "@/components/ui/button"
import { Check } from "lucide-react"
import { useAuth } from "@/lib/auth"

const plans = [
  {
    name: "Free",
    price: "$0",
    description: "Perfecto para individuos",
    features: [
      "Hasta 3 proyectos",
      "Seguimiento de tiempo básico",
      "1 usuario",
      "Exportación básica de reportes",
      "Soporte por email"
    ]
  },
  {
    name: "Pro",
    price: "$12",
    description: "Ideal para equipos pequeños",
    features: [
      "Proyectos ilimitados",
      "Seguimiento de tiempo avanzado",
      "Hasta 5 usuarios",
      "Reportes detallados",
      "Integraciones",
      "Soporte prioritario"
    ],
    popular: true
  },
  {
    name: "Enterprise",
    price: "$29",
    description: "Para organizaciones",
    features: [
      "Todo en Pro",
      "Usuarios ilimitados",
      "API completa",
      "SAML/SSO",
      "Entrenamiento dedicado",
      "Soporte 24/7"
    ]
  }
]

export function PricingSection() {
  const { loginWithGoogle } = useAuth()

  return (
    <section className="py-20 bg-gray-50 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Planes simples y transparentes
          </h2>
          <p className="text-xl text-gray-600">
            Elige el plan que mejor se adapte a tus necesidades. Sin sorpresas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <div 
              key={plan.name}
              className={`relative bg-white rounded-2xl p-8 border-2 ${
                plan.popular 
                  ? 'border-toggl-red shadow-xl scale-105' 
                  : 'border-gray-200 shadow-lg'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-toggl-red text-white px-4 py-1 rounded-full text-sm font-medium">
                    Más Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <div className="flex items-baseline justify-center gap-1 mb-2">
                  <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                  <span className="text-gray-600">/mes</span>
                </div>
                <p className="text-gray-600">{plan.description}</p>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button 
                onClick={loginWithGoogle}
                className={`w-full ${
                  plan.popular 
                    ? 'bg-toggl-red hover:bg-toggl-red/90' 
                    : 'bg-gray-900 hover:bg-gray-800'
                } text-white`}
                size="lg"
              >
                Comenzar Ahora
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}