import type { Metadata } from "next";
import CorporatePageShell from "@/components/layouts/CorporatePageShell";

export const metadata: Metadata = {
  title: "Disciplinas | Eru-BA Drilling Consulting",
  description:
    "Página de disciplinas técnicas en desarrollo interno para Eru-BA Drilling Consulting.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DisciplinasPage() {
  return (
    <CorporatePageShell
      eyebrow="Eru-BA Drilling Consulting"
      title="Disciplinas"
      lead="Esta sección se encuentra en desarrollo interno como parte de la arquitectura V1.0 del sitio web corporativo."
    >
      <section
        aria-labelledby="disciplinas-status-heading"
        className="max-w-2xl border border-neutral-800 bg-neutral-900/40 p-6 sm:p-8"
      >
        <h2
          id="disciplinas-status-heading"
          className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-300"
        >
          Estado de la ruta
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-neutral-400">
          Las especialidades técnicas, áreas de conocimiento y capacidades
          profesionales oficiales de Eru-BA Drilling Consulting se publicarán en
          la Fase 09 tras su validación correspondiente.
        </p>
      </section>
    </CorporatePageShell>
  );
}
