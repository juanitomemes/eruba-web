/**
 * Shared editorial content for Eru-BA Drilling Experience.
 * Consumed by both immersive 3D experience and static accessible fallback.
 */

export interface EditorialPillar {
  readonly id: string;
  readonly title: string;
  readonly description: string;
}

export type ServiceId =
  | "drilling"
  | "maintenance"
  | "consulting"
  | "drilling_training"
  | "safety_training";

export interface EditorialService {
  readonly id: ServiceId;
  readonly priority: number;
  readonly number: string;
  readonly title: string;
  readonly description: string;
}

export interface EditorialCtaMetadata {
  readonly label: string;
  readonly destination: string;
  /** True only when the target corporate section/route exists in the rendered DOM */
  readonly isDestinationReady: boolean;
}

export interface DrillingEditorialContent {
  readonly hero: {
    readonly eyebrow: string;
    readonly title: string;
    readonly titleHighlight: string;
    readonly body: string;
    readonly ctaPrimary: string;
    readonly ctaSecondary: string;
    readonly scrollHint: string;
  };
  readonly intro: {
    readonly eyebrow: string;
    readonly headline: string;
    readonly conclusion: string;
    readonly body: string;
  };
  readonly subsurface: {
    readonly eyebrow: string;
    readonly headline: string;
    readonly body: string;
    readonly technicalDisclaimer: string;
  };
  readonly engineering: {
    readonly id: string;
    readonly eyebrow: string;
    readonly headline: string;
    readonly body: string;
    readonly pillars: readonly EditorialPillar[];
  };
  readonly services: {
    readonly id: string;
    readonly eyebrow: string;
    readonly headline: string;
    readonly body: string;
    readonly items: readonly EditorialService[];
  };
  readonly aquifer: {
    readonly id: string;
    readonly eyebrow: string;
    readonly headline: string;
    readonly body: string;
    readonly disclaimer: string;
    readonly primaryCta: EditorialCtaMetadata;
  };
}

export const DRILLING_CONTENT: DrillingEditorialContent = {
  hero: {
    eyebrow: "Ingeniería que llega más profundo",
    title: "Calidad e Ingeniería en",
    titleHighlight: "Perforación de Pozos de Agua Profundos.",
    body: "Experiencia técnica, ingeniería y seguridad aplicadas a proyectos de perforación de pozos de agua en México.",
    ctaPrimary: "Conocer Eru-BA",
    ctaSecondary: "Hablemos de un proyecto",
    scrollHint: "Desliza para iniciar",
  },
  intro: {
    eyebrow: "02 / Filosofía de perforación",
    headline: "Un pozo no comienza con la perforadora.",
    conclusion: "Comienza con ingeniería.",
    body: "El éxito y longevidad de una obra subterránea dependen del análisis hidrogeológico previo, la selección adecuada del tren de perforación y un control riguroso de cada parámetro operativo.",
  },
  subsurface: {
    eyebrow: "03 / El subsuelo",
    headline: "Cada proyecto presenta condiciones diferentes.",
    body: "Comprender lo que ocurre durante la perforación permite tomar mejores decisiones en cada etapa de la obra.",
    technicalDisclaimer:
      "Visualización conceptual de la interacción de perforación; no representa una formación litológica ni un proyecto específico.",
  },
  engineering: {
    id: "engineering",
    eyebrow: "04 / Ingeniería aplicada",
    headline: "La ingeniería orienta cada decisión.",
    body: "El análisis de las condiciones del proyecto, la planeación y el control técnico permiten orientar las decisiones durante la perforación de un pozo de agua.",
    pillars: [
      {
        id: "planning",
        title: "Planeación",
        description: "Definición de criterios y estrategia de trabajo.",
      },
      {
        id: "analysis",
        title: "Análisis",
        description: "Comprensión de las condiciones del proyecto.",
      },
      {
        id: "control",
        title: "Control",
        description: "Seguimiento de parámetros operativos.",
      },
      {
        id: "supervision",
        title: "Supervisión",
        description: "Seguimiento técnico de la ejecución.",
      },
    ],
  },
  services: {
    id: "services",
    eyebrow: "05 / Nuestros servicios",
    headline: "Ingeniería aplicada a cada etapa del proyecto.",
    body: "Servicios especializados en perforación, mantenimiento, consultoría y entrenamiento para proyectos de pozos de agua.",
    items: [
      {
        id: "drilling",
        priority: 1,
        number: "01",
        title: "Perforación",
        description: "Ingeniería aplicada al desarrollo de pozos de agua.",
      },
      {
        id: "maintenance",
        priority: 2,
        number: "02",
        title: "Mantenimiento",
        description: "Atención especializada a pozos de agua existentes.",
      },
      {
        id: "consulting",
        priority: 3,
        number: "03",
        title: "Consultoría e ingeniería",
        description:
          "Análisis y acompañamiento técnico para la toma de decisiones.",
      },
      {
        id: "drilling_training",
        priority: 4,
        number: "04",
        title: "Entrenamientos en perforación",
        description:
          "Desarrollo de competencias técnicas en operaciones de perforación.",
      },
      {
        id: "safety_training",
        priority: 5,
        number: "05",
        title: "Entrenamientos en seguridad",
        description:
          "Fortalecimiento de la cultura de seguridad operacional.",
      },
    ],
  },
  aquifer: {
    id: "aquifer",
    eyebrow: "06 / El acuífero",
    headline:
      "Nuestro objetivo: maximizar la capacidad de aportación del acuífero.",
    body: "Ingeniería, experiencia y criterio técnico aplicados al desarrollo de pozos de agua, considerando las condiciones particulares de cada proyecto.",
    disclaimer:
      "Visualización conceptual. No representa una formación geológica ni un proyecto específico.",
    primaryCta: {
      label: "Hablemos de tu proyecto",
      destination: "#contacto",
      isDestinationReady: false,
    },
  },
} as const;
