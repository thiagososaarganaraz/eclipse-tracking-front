import { AIInsightsDto } from '@/types/index';

// Mock data pools
const mockProjects = [
  'Proyecto Phoenix',
  'Initiative Alpha',
  'Proyecto Sentinel',
  'Initiative Beta',
  'Proyecto Nexus',
  'Initiative Gamma'
];

const mockTeams = [
  'Equipo Frontend',
  'Team Backend',
  'Equipo DevOps',
  'Team QA',
  'Equipo Data',
  'Team Mobile'
];

const mockMembers = [
  'Juan García',
  'María López',
  'Carlos Rodriguez',
  'Ana Martínez',
  'Pedro Díaz',
  'Laura Sánchez'
];

// Insight templates with variables
const insightTemplates = [
  () => {
    const team = mockTeams[Math.floor(Math.random() * mockTeams.length)];
    const efficiency = Math.floor(Math.random() * (95 - 85) + 85);
    return `${team} mostró una eficiencia del ${efficiency}% en el último sprint`;
  },
  () => {
    const project = mockProjects[Math.floor(Math.random() * mockProjects.length)];
    const days = Math.floor(Math.random() * (5 - 1) + 1);
    return `${project} está ${days} días adelantado en el cronograma`;
  },
  () => {
    const team = mockTeams[Math.floor(Math.random() * mockTeams.length)];
    return `La carga de trabajo está distribuida equitativamente entre los miembros del ${team}`;
  },
  () => {
    const member = mockMembers[Math.floor(Math.random() * mockMembers.length)];
    const hours = Math.floor(Math.random() * (42 - 35) + 35);
    return `${member} completó ${hours} horas de trabajo en la última semana`;
  },
  () => {
    const project = mockProjects[Math.floor(Math.random() * mockProjects.length)];
    const percentage = Math.floor(Math.random() * (85 - 60) + 60);
    return `${project} ha alcanzado el ${percentage}% de avance planificado`;
  },
  () => {
    const team = mockTeams[Math.floor(Math.random() * mockTeams.length)];
    const percentage = Math.floor(Math.random() * (30 - 15) + 15);
    return `${team} redujo el tiempo de resolución de tickets en ${percentage}%`;
  },
  () => {
    const project = mockProjects[Math.floor(Math.random() * mockProjects.length)];
    const velocity = Math.floor(Math.random() * (45 - 30) + 30);
    return `${project} mantiene una velocidad de ${velocity} story points por sprint`;
  },
  () => {
    const team = mockTeams[Math.floor(Math.random() * mockTeams.length)];
    const percentage = Math.floor(Math.random() * (25 - 10) + 10);
    return `${team} mejoró la retención de conocimiento en ${percentage}%`;
  }
];

// Risk templates
const riskTemplates = [
  () => {
    const project = mockProjects[Math.floor(Math.random() * mockProjects.length)];
    const budget = Math.floor(Math.random() * (90 - 70) + 70);
    const completion = Math.floor(Math.random() * (60 - 30) + 30);
    return `${project} ha consumido el ${budget}% del presupuesto con ${completion}% de avance`;
  },
  () => {
    const team = mockTeams[Math.floor(Math.random() * mockTeams.length)];
    const count = Math.floor(Math.random() * (4 - 1) + 1);
    const utilization = Math.floor(Math.random() * (70 - 40) + 40);
    return `${count} miembros del ${team} tienen utilización por debajo del ${utilization}%`;
  },
  () => {
    const project = mockProjects[Math.floor(Math.random() * mockProjects.length)];
    const days = Math.floor(Math.random() * (7 - 2) + 2);
    return `${project} está en riesgo de retrasar su deadline en ${days} días`;
  },
  () => {
    const member = mockMembers[Math.floor(Math.random() * mockMembers.length)];
    const percentage = Math.floor(Math.random() * (35 - 15) + 15);
    return `${member} tiene una carga de trabajo ${percentage}% superior al promedio del equipo`;
  },
  () => {
    const project = mockProjects[Math.floor(Math.random() * mockProjects.length)];
    const bugs = Math.floor(Math.random() * (25 - 10) + 10);
    return `${project} acumula ${bugs} bugs críticos sin resolver`;
  },
  () => {
    const team = mockTeams[Math.floor(Math.random() * mockTeams.length)];
    const percentage = Math.floor(Math.random() * (20 - 8) + 8);
    return `${team} está experimentando ausentismo del ${percentage}% en los próximos 30 días`;
  },
  () => {
    const project = mockProjects[Math.floor(Math.random() * mockProjects.length)];
    const days = Math.floor(Math.random() * (14 - 3) + 3);
    return `${project} tiene tareas bloqueadas hace más de ${days} días`;
  }
];

// Recommendation templates
const recommendationTemplates = [
  () => {
    const team = mockTeams[Math.floor(Math.random() * mockTeams.length)];
    return `Considerar agregar sesiones de code review para mejorar calidad en ${team}`;
  },
  () => {
    const team = mockTeams[Math.floor(Math.random() * mockTeams.length)];
    return `Revisar la asignación de tareas en ${team} para mejor balance de carga`;
  },
  () => {
    const project = mockProjects[Math.floor(Math.random() * mockProjects.length)];
    return `Priorizar bugs críticos de ${project} para mantener timeline`;
  },
  () => {
    const quarter = ['Q' + Math.ceil(Math.random() * 4)][0];
    const tech = ['Next.js', 'TypeScript', 'React', 'Kubernetes', 'GraphQL', 'Docker'][
      Math.floor(Math.random() * 6)
    ];
    return `Programar training sobre ${tech} para ${quarter}`;
  },
  () => {
    const project = mockProjects[Math.floor(Math.random() * mockProjects.length)];
    return `Aumentar recursos en ${project} para cumplir con el timeline establecido`;
  },
  () => {
    const team = mockTeams[Math.floor(Math.random() * mockTeams.length)];
    return `Implementar daily standups más estructurados en ${team}`;
  },
  () => {
    const project = mockProjects[Math.floor(Math.random() * mockProjects.length)];
    return `Documentar procesos técnicos de ${project} antes de Q1`;
  },
  () => {
    const member = mockMembers[Math.floor(Math.random() * mockMembers.length)];
    return `Asumir mentoring de ${member} para desarrollo profesional`;
  },
  () => {
    return `Implementar system de rotación de roles para mejorar versatilidad del equipo`;
  },
  () => {
    const team = mockTeams[Math.floor(Math.random() * mockTeams.length)];
    return `Establecer métricas de rendimiento claras para ${team}`;
  }
];

/**
 * Generates random mock AI insights data
 * Ensures variety and realistic data
 */
export function generateMockInsights(): AIInsightsDto {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Generate insights (3-5 items)
  const insightsCount = Math.floor(Math.random() * (5 - 3 + 1)) + 3;
  const insights: string[] = [];
  const usedInsightIndices = new Set<number>();

  for (let i = 0; i < insightsCount; i++) {
    let randomIdx = Math.floor(Math.random() * insightTemplates.length);
    while (usedInsightIndices.has(randomIdx) && usedInsightIndices.size < insightTemplates.length) {
      randomIdx = Math.floor(Math.random() * insightTemplates.length);
    }
    usedInsightIndices.add(randomIdx);
    insights.push(insightTemplates[randomIdx]());
  }

  // Generate risks (2-4 items)
  const risksCount = Math.floor(Math.random() * (4 - 2 + 1)) + 2;
  const risks: string[] = [];
  const usedRiskIndices = new Set<number>();

  for (let i = 0; i < risksCount; i++) {
    let randomIdx = Math.floor(Math.random() * riskTemplates.length);
    while (usedRiskIndices.has(randomIdx) && usedRiskIndices.size < riskTemplates.length) {
      randomIdx = Math.floor(Math.random() * riskTemplates.length);
    }
    usedRiskIndices.add(randomIdx);
    risks.push(riskTemplates[randomIdx]());
  }

  // Generate recommendations (3-5 items)
  const recommendationsCount = Math.floor(Math.random() * (5 - 3 + 1)) + 3;
  const recommendations: string[] = [];
  const usedRecIndices = new Set<number>();

  for (let i = 0; i < recommendationsCount; i++) {
    let randomIdx = Math.floor(Math.random() * recommendationTemplates.length);
    while (usedRecIndices.has(randomIdx) && usedRecIndices.size < recommendationTemplates.length) {
      randomIdx = Math.floor(Math.random() * recommendationTemplates.length);
    }
    usedRecIndices.add(randomIdx);
    recommendations.push(recommendationTemplates[randomIdx]());
  }

  return {
    insights,
    risks,
    recommendations,
    generatedAt: now.toISOString(),
    period: `${formatDate(thirtyDaysAgo)} to ${formatDate(now)}`
  };
}
