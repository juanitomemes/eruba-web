import type { Metadata } from "next";
import CorporatePageShell from "@/components/layouts/CorporatePageShell";
import { SITE_IDENTITY } from "@/lib/siteNavigation";

export const metadata: Metadata = {
  title: "Contacto | Eru-BA Drilling Consulting",
  description:
    "Página de contacto corporativo en desarrollo interno para Eru-BA Drilling Consulting.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ContactoPage() {
  return (
    <CorporatePageShell
      eyebrow="Eru-BA Drilling Consulting"
      title="Contacto"
      lead="Esta sección se encuentra en desarrollo interno como parte de la arquitectura V1.0 del sitio web corporativo."
    >
      <section
        aria-labelledby="contacto-status-heading"
        className="max-w-2xl border border-neutral-800 bg-neutral-900/40 p-6 sm:p-8"
      >
        <h2
          id="contacto-status-heading"
          className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-300"
        >
          Estado de la ruta
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-neutral-400">
          El formulario funcional y los canales corporativos oficiales de
          contacto se integrarán en la Fase 10.
        </p>
        <p className="mt-4 text-xs uppercase tracking-[0.18em] text-neutral-400">
          {SITE_IDENTITY.location} · {SITE_IDENTITY.coverage}
        </p>
      </section>
    </CorporatePageShell>
  );
}
