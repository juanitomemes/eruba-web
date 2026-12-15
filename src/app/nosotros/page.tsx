import type { Metadata } from "next";
import CorporatePageShell from "@/components/layouts/CorporatePageShell";

export const metadata: Metadata = {
  title: "Nosotros | Eru-BA Drilling Consulting",
  description:
    "Página corporativa en desarrollo interno para Eru-BA Drilling Consulting.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NosotrosPage() {
  return (
    <CorporatePageShell
      eyebrow="Eru-BA Drilling Consulting"
      title="Nosotros"
      lead="Esta sección se encuentra en desarrollo interno como parte de la arquitectura V1.0 del sitio web corporativo."
    >
      <section
        aria-labelledby="nosotros-status-heading"
        className="max-w-2xl border border-neutral-800 bg-neutral-900/40 p-6 sm:p-8"
      >
        <h2
          id="nosotros-status-heading"
          className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-300"
        >
          Estado de la ruta
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-neutral-400">
          El contenido institucional validado de Eru-BA Drilling Consulting
          (quiénes somos, misión, visión, valores y equipo multidisciplinario)
          se integrará en la Fase 08.
        </p>
      </section>
    </CorporatePageShell>
  );
}
