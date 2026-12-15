import type { ReactNode } from "react";
import Link from "next/link";

interface CorporatePageShellProps {
  eyebrow: string;
  title: string;
  lead: string;
  children?: ReactNode;
}

/**
 * Shared Server Component shell for independent corporate routes in V1.0.
 * Provides consistent editorial width, single <main> landmark, single <h1>,
 * and conventional document flow without WebGL or ScrollTrigger dependencies.
 */
export default function CorporatePageShell({
  eyebrow,
  title,
  lead,
  children,
}: CorporatePageShellProps) {
  return (
    <main className="flex-1 bg-neutral-950 text-white selection:bg-red-600 selection:text-white">
      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-6 sm:py-24 lg:px-10">
        <div className="max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-neutral-400 md:text-sm">
            {eyebrow}
          </p>
          <div className="mb-6 h-[2px] w-12 bg-red-600" aria-hidden="true" />
          <h1 className="text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl md:text-5xl">
            {title}
          </h1>
          <p className="mt-6 text-base leading-relaxed text-neutral-300 md:text-lg">
            {lead}
          </p>
        </div>

        {children && <div className="mt-12">{children}</div>}

        <div className="mt-12">
          <Link
            href="/"
            className="inline-flex items-center justify-center border border-white/30 px-5 py-3 text-sm font-semibold text-white transition hover:border-red-600 hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </main>
  );
}
