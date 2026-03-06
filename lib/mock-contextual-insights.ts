/**
 * Mock data for contextual AI insights by page
 * Each context type provides specific, actionable insights
 */

export type InsightContext = 
  | 'dashboard' 
  | 'projects' 
  | 'time-tracking' 
  | 'teams' 
  | 'team-availability' 
  | 'billing' 
  | 'invoices'

export interface ContextualInsight {
  id: string
  title: string
  description: string
  icon: string
  actionable: boolean
  severity: 'info' | 'warning' | 'success'
  relatedMetric?: string
  relatedValue?: string | number
}

// Dashboard insights
const dashboardInsights: ContextualInsight[] = [
  {
    id: 'dashboard-1',
    title: 'Productividad máxima',
    description: 'El equipo tiene máxima productividad los miércoles y jueves. Considera agendar tareas críticas en estos días.',
    icon: '📈',
    actionable: true,
    severity: 'success',
    relatedMetric: 'Días pico',
    relatedValue: 'Wed, Thu'
  },
  {
    id: 'dashboard-2',
    title: 'Tiempo promedio de tareas',
    description: 'Las tareas tardan 23% más los viernes. Planifica iteraciones completas antes del fin de semana.',
    icon: '⏱️',
    actionable: true,
    severity: 'info',
    relatedMetric: 'Desaceleración',
    relatedValue: '23%'
  },
  {
    id: 'dashboard-3',
    title: 'Equilibrio del equipo',
    description: '2 miembros del equipo tienen 35% más carga que el promedio. Considera redistribuir.',
    icon: '⚖️',
    actionable: true,
    severity: 'warning',
    relatedMetric: 'Desbalance',
    relatedValue: '35%'
  }
]

// Projects insights
const projectsInsights: ContextualInsight[] = [
  {
    id: 'projects-1',
    title: 'Presupuesto en riesgo',
    description: '3 proyectos están a 80%+ de su presupuesto. Revisa scope antes de que se agoten recursos.',
    icon: '💰',
    actionable: true,
    severity: 'warning',
    relatedMetric: 'Proyectos en riesgo',
    relatedValue: '3'
  },
  {
    id: 'projects-2',
    title: 'Proyectos en timeline',
    description: '5 proyectos están adelantados en su cronograma. Excelente progreso.',
    icon: '✅',
    actionable: false,
    severity: 'success',
    relatedMetric: 'En tiempo',
    relatedValue: '5'
  },
  {
    id: 'projects-3',
    title: 'Actividad reciente',
    description: 'Los proyectos "Initiative Alpha" e "Initiative Beta" no han tenido actualizaciones en 7 días.',
    icon: '⚠️',
    actionable: true,
    severity: 'warning',
    relatedMetric: 'Sin actividad',
    relatedValue: '7 días'
  }
]

// Time tracking insights
const timeTrackingInsights: ContextualInsight[] = [
  {
    id: 'time-1',
    title: 'Patrón de productividad',
    description: 'Las horas más productivas son 10 AM - 12 PM. Agenda meetings importantes después de este window.',
    icon: '🎯',
    actionable: true,
    severity: 'success',
    relatedMetric: 'Peak hours',
    relatedValue: '10-12 AM'
  },
  {
    id: 'time-2',
    title: 'Horas extra detectadas',
    description: 'El equipo trabaja en promedio 3.5 horas extra semanales. Considera descansos adicionales.',
    icon: '😴',
    actionable: true,
    severity: 'warning',
    relatedMetric: 'Horas extra/semana',
    relatedValue: '3.5h'
  },
  {
    id: 'time-3',
    title: 'Utilización de proyectos',
    description: 'Solo 2 de 8 proyectos reciben más del 20% del tiempo. Otros están subfinanciados.',
    icon: '📊',
    actionable: true,
    severity: 'info',
    relatedMetric: 'Distribución',
    relatedValue: '2/8'
  }
]

// Teams insights
const teamsInsights: ContextualInsight[] = [
  {
    id: 'teams-1',
    title: 'Colaboración efectiva',
    description: 'El Equipo Frontend tiene la mayor eficiencia de colaboración (92%). Modelo de referencia.',
    icon: '🤝',
    actionable: false,
    severity: 'success',
    relatedMetric: 'Eficiencia',
    relatedValue: '92%'
  },
  {
    id: 'teams-2',
    title: 'Carga desbalanceada',
    description: 'Carlos Rodriguez tiene 45% más tareas que el promedio. Rebalancear para evitar burnout.',
    icon: '😤',
    actionable: true,
    severity: 'warning',
    relatedMetric: 'Sobre-utilizado',
    relatedValue: '45%'
  },
  {
    id: 'teams-3',
    title: 'Necesidad de onboarding',
    description: 'Laura Sánchez lleva 30 días en el equipo. Su productividad está 25% por debajo del promedio.',
    icon: '📚',
    actionable: true,
    severity: 'info',
    relatedMetric: 'Ramp-up time',
    relatedValue: '30 días'
  }
]

// Team availability insights
const availabilityInsights: ContextualInsight[] = [
  {
    id: 'availability-1',
    title: 'Disponibilidad subutilizada',
    description: '2 miembros tienen 40%+ de tiempo sin asignación. Asigna tareas pendientes.',
    icon: '👥',
    actionable: true,
    severity: 'warning',
    relatedMetric: 'Ociosos',
    relatedValue: '2'
  },
  {
    id: 'availability-2',
    title: 'Picos de demanda',
    description: 'Las Fridays tienen 30% menos disponibilidad. Distribuye deadlines más uniformemente.',
    icon: '📅',
    actionable: true,
    severity: 'info',
    relatedMetric: 'Variación',
    relatedValue: '30%'
  },
  {
    id: 'availability-3',
    title: 'Optimización de recursos',
    description: 'Si balanceas carga por hora, podrías reducir tiempo de proyecto en 15%.',
    icon: '⚡',
    actionable: true,
    severity: 'success',
    relatedMetric: 'Mejora potencial',
    relatedValue: '15%'
  }
]

// Billing insights
const billingInsights: ContextualInsight[] = [
  {
    id: 'billing-1',
    title: 'Presupuesto excedido',
    description: '2 budgets han excedido su límite asignado. Requiere revisión urgente.',
    icon: '❌',
    actionable: true,
    severity: 'warning',
    relatedMetric: 'Excedidos',
    relatedValue: '2'
  },
  {
    id: 'billing-2',
    title: 'ROI positivo',
    description: 'Tus proyectos generan $450K en ingresos vs $135K en costos. Ratio 3.3x.',
    icon: '💹',
    actionable: false,
    severity: 'success',
    relatedMetric: 'ROI',
    relatedValue: '3.3x'
  },
  {
    id: 'billing-3',
    title: 'Ingresos pendientes',
    description: '$24,500 en invoices pendientes de pago por más de 30 días.',
    icon: '📋',
    actionable: true,
    severity: 'warning',
    relatedMetric: 'Overdue',
    relatedValue: '$24.5K'
  }
]

// Invoices insights
const invoicesInsights: ContextualInsight[] = [
  {
    id: 'invoices-1',
    title: 'Facturas pendientes',
    description: '4 invoices esperando pago. Promedio 15 días desde emisión.',
    icon: '⏳',
    actionable: true,
    severity: 'warning',
    relatedMetric: 'Pendientes',
    relatedValue: '4'
  },
  {
    id: 'invoices-2',
    title: 'Clientes puntuales',
    description: 'Tech Solutions Inc paga en promedio 8 días. Cliente confiable.',
    icon: '✨',
    actionable: false,
    severity: 'success',
    relatedMetric: 'Pago rápido',
    relatedValue: '8 días'
  },
  {
    id: 'invoices-3',
    title: 'Ciclo de pago',
    description: 'El ciclo promedio de pago es 22 días. Considera pagos por adelantado.',
    icon: '💳',
    actionable: true,
    severity: 'info',
    relatedMetric: 'Ciclo',
    relatedValue: '22 días'
  }
]

const insightsByContext: Record<InsightContext, ContextualInsight[]> = {
  dashboard: dashboardInsights,
  projects: projectsInsights,
  'time-tracking': timeTrackingInsights,
  teams: teamsInsights,
  'team-availability': availabilityInsights,
  billing: billingInsights,
  invoices: invoicesInsights
}

/**
 * Get 1-2 random insights for a specific context
 */
export function getContextualInsights(context: InsightContext, count: number = 2): ContextualInsight[] {
  const insights = insightsByContext[context] || []
  const shuffled = [...insights].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, Math.min(count, insights.length))
}

/**
 * Get a specific insight by ID
 */
export function getInsightById(id: string): ContextualInsight | undefined {
  for (const contextInsights of Object.values(insightsByContext)) {
    const insight = contextInsights.find(i => i.id === id)
    if (insight) return insight
  }
  return undefined
}

/**
 * Get all insights for a context
 */
export function getAllContextInsights(context: InsightContext): ContextualInsight[] {
  return insightsByContext[context] || []
}
