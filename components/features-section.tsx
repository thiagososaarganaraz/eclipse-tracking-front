"use client"

import { Calendar, Users, BarChart3, DollarSign, Shield, Zap } from "lucide-react"

const features = [
  {
    icon: Calendar,
    title: "Seguimiento Inteligente",
    description: "Registra tu tiempo con nuestra interfaz de calendario intuitiva. Arrastra y suelta para crear entradas rápidamente."
  },
  {
    icon: Users,
    title: "Gestión de Equipos",
    description: "Coordina tu equipo, gestiona disponibilidades y asigna proyectos de manera eficiente."
  },
  {
    icon: BarChart3,
    title: "Analíticas Avanzadas",
    description: "Obtén insights detallados sobre productividad, distribución de tiempo y métricas de equipo."
  },
  {
    icon: DollarSign,
    title: "Control de Presupuestos",
    description: "Mantén el control de tus finanzas con seguimiento de presupuestos por proyecto y equipo."
  },
  {
    icon: Shield,
    title: "Seguridad Enterprise",
    description: "Tus datos están protegidos con encriptación de grado empresarial y backups automáticos."
  },
  {
    icon: Zap,
    title: "Integraciones",
    description: "Conecta con tus herramientas favoritas como Slack, Google Calendar y más."
  }
]

export function FeaturesSection() {
  return (
    <section className="py-20 bg-white px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Todo lo que necesitas para gestionar tu tiempo
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Una plataforma completa diseñada para equipos modernos que valoran su tiempo y productividad.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div 
              key={feature.title}
              className="group p-6 bg-gray-50 rounded-xl hover:bg-white hover:shadow-lg transition-all duration-300 border border-gray-200"
            >
              <div className="w-12 h-12 bg-toggl-red rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <feature.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}