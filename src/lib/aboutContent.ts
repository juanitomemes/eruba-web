/**
 * Centralized institutional editorial content for the /nosotros route (V1.0).
 *
 * Content governance:
 * - Approved institutional texts are preserved verbatim (accents, punctuation, order).
 * - Semantic emphasis is represented via structured segments (no dangerouslySetInnerHTML).
 * - Supplemental UI headings/subtitles proposed for navigation and layout clarity are
 *   documented explicitly in comments and docs/phase-08-implementation.md.
 * - Supplied team profiles are retained strictly as an internal server-side draft until
 *   current membership, publication authorization, and authentic portraits are confirmed.
 */

import { SITE_ROUTES, type SiteRoutePath } from "./siteNavigation";

export interface EditorialTextSegment {
  readonly text: string;
  readonly emphasis?: boolean;
}

export interface InstitutionalHighlight {
  readonly id: string;
  readonly value: string;
  readonly label: string;
}

export interface EditorialPillarBlock {
  readonly id: "mission" | "vision";
  readonly label: string;
  readonly headline: string;
  readonly paragraphs: readonly (readonly EditorialTextSegment[])[];
}

export interface InstitutionalValue {
  readonly number: string;
  readonly name: string;
}

export interface DraftTeamProfile {
  readonly id: string;
  readonly name: string;
  readonly specialty: string;
}

export interface ClosingLink {
  readonly label: string;
  readonly href: SiteRoutePath;
}

export interface AboutPageContent {
  readonly metadata: {
    readonly title: string;
    readonly description: string;
  };
  readonly introduction: {
    readonly eyebrow: string;
    readonly headline: string;
    readonly paragraphs: readonly string[];
    readonly highlights: readonly InstitutionalHighlight[];
  };
  readonly mission: EditorialPillarBlock;
  readonly vision: EditorialPillarBlock;
  readonly values: {
    /** Proposed supplemental eyebrow for visual hierarchy */
    readonly eyebrow: string;
    readonly heading: string;
    readonly items: readonly InstitutionalValue[];
  };
  readonly team: {
    /** Proposed supplemental eyebrow for visual hierarchy */
    readonly eyebrow: string;
    readonly heading: string;
    /** Proposed editorial subtitle */
    readonly subtitle: string;
    /** Neutral institutional text displayed while individual profile publication is pending */
    readonly neutralSummary: string;
  };
  readonly closing: {
    /** Proposed editorial closing heading */
    readonly heading: string;
    readonly primaryLink: ClosingLink;
    readonly secondaryLink: ClosingLink;
  };
}

/**
 * Authorization gate for individual team profile publication.
 * Must remain false until membership, publication consent, and authentic portraits
 * are explicitly confirmed by the user (planned for Sprint S08-02).
 */
export const TEAM_PUBLICATION_AUTHORIZED = false;

/**
 * Internal draft reference from user-provided institutional presentation.
 * Not rendered publicly and not serialized to client payloads while
 * TEAM_PUBLICATION_AUTHORIZED is false.
 */
export const DRAFT_TEAM_PROFILES: readonly DraftTeamProfile[] = [
  {
    id: "alberto-bautista",
    name: "Alberto Bautista",
    specialty: "Pozos de hidrocarburos desviados",
  },
  {
    id: "eruviel-moreno",
    name: "Eruviel Moreno",
    specialty: "Pozos de agua verticales",
  },
  {
    id: "alejandro-flores",
    name: "Alejandro Flores",
    specialty: "Perforación en aguas profundas",
  },
  {
    id: "rito-garcia",
    name: "Rito García",
    specialty: "Pozos geotérmicos",
  },
  {
    id: "mario-santos",
    name: "Mario Santos",
    specialty: "Pozos de hidrocarburos horizontales",
  },
] as const;

export const ABOUT_CONTENT: AboutPageContent = {
  metadata: {
    title: "Nosotros | Eru-BA Drilling Consulting",
    description:
      "Conoce a Eru-BA Drilling Consulting, nuestra misión, visión, valores y enfoque de ingeniería aplicada a la perforación de pozos de agua en México.",
  },
  introduction: {
    eyebrow: "Conoce Eru-BA",
    headline: "Ingeniería, conocimiento y compromiso con la calidad.",
    paragraphs: [
      "Somos Eru-BA Drilling Consulting, una empresa especializada en ingeniería aplicada a la perforación de pozos profundos de agua, comprometida con la mejora continua y la incorporación de las mejores prácticas de trabajo de la industria.",
      "Como consultores, nuestro enfoque va más allá de perforar un pozo. Buscamos fortalecer el proceso constructivo mediante buenas prácticas de manufactura, ingeniería aplicada y criterios técnicos orientados a generar seguridad, confianza y calidad.",
      "Con más de 10 años de experiencia y cobertura en la República Mexicana, trabajamos para contribuir al desarrollo de pozos de agua de calidad, en beneficio de nuestros clientes, del medio ambiente y de quienes participan en su construcción.",
    ],
    highlights: [
      {
        id: "experience",
        value: "+10 años",
        label: "De experiencia",
      },
      {
        id: "coverage",
        value: "México",
        label: "Cobertura nacional",
      },
    ],
  },
  mission: {
    id: "mission",
    label: "Misión",
    headline: "Seguridad y confianza.",
    paragraphs: [
      [
        { text: "Brindar a nuestros clientes la " },
        { text: "seguridad", emphasis: true },
        {
          text: " de que la construcción de sus pozos de agua se orienta por las mejores prácticas de trabajo recomendadas de la industria.",
        },
      ],
      [
        { text: "Generar la " },
        { text: "confianza", emphasis: true },
        {
          text: " de que, mediante nuestra participación en el sitio de los trabajos, conocerán de manera directa, transparente y honesta cómo se ejecutan las actividades, con el objetivo de identificar y corregir desviaciones que contribuyan a la calidad constructiva del pozo.",
        },
      ],
    ],
  },
  vision: {
    id: "vision",
    label: "Visión",
    headline: "Prevenir.",
    paragraphs: [
      [
        { text: "Prevenir", emphasis: true },
        {
          text: " la reducción del potencial hídrico, la disminución de la vida útil de los pozos y las pérdidas económicas de nuestros clientes asociadas a mantenimientos prematuros.",
        },
      ],
      [
        {
          text: "Promover un proceso constructivo que enfatice la correcta ejecución de las actividades críticas, mediante la aplicación de buenas prácticas de manufactura y mejores prácticas de trabajo recomendadas de la industria.",
        },
      ],
    ],
  },
  values: {
    eyebrow: "Principios institucionales",
    heading: "Valores",
    items: [
      { number: "01", name: "Seguridad" },
      { number: "02", name: "Enseñar" },
      { number: "03", name: "Colaboración" },
      { number: "04", name: "Motivar" },
      { number: "05", name: "Confianza" },
      { number: "06", name: "Objetividad" },
      { number: "07", name: "Prevención" },
    ],
  },
  team: {
    eyebrow: "Especialización técnica",
    heading: "Equipo multidisciplinario",
    subtitle:
      "Diferentes especialidades. Una visión compartida de ingeniería aplicada.",
    neutralSummary:
      "Nuestro trabajo integra criterios técnicos de diversas especialidades vinculadas a la perforación y a la ingeniería aplicada, orientados a fortalecer la planeación, el seguimiento en sitio y la calidad constructiva de los pozos de agua en México.",
  },
  closing: {
    heading: "Conoce nuestras disciplinas.",
    primaryLink: {
      label: "Explorar disciplinas",
      href: SITE_ROUTES.disciplines,
    },
    secondaryLink: {
      label: "Contacto",
      href: SITE_ROUTES.contact,
    },
  },
} as const;
