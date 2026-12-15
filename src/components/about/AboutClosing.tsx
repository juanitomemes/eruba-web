import Link from "next/link";
import { ABOUT_CONTENT } from "@/lib/aboutContent";

/**
 * Section 06: Cierre institucional
 * Compact editorial closing connecting /nosotros with /disciplinas and /contacto.
 */
export default function AboutClosing() {
  const { closing } = ABOUT_CONTENT;

  return (
    <section
      aria-labelledby="about-closing-heading"
      className="border-t border-neutral-800/80 bg-[#181818]/50 py-14 sm:py-20"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <div
              className="mb-4 h-[2px] w-10 bg-red-600"
              aria-hidden="true"
            />
            <h2
              id="about-closing-heading"
              className="text-2xl font-black leading-tight tracking-tight text-[#f5f5f5] sm:text-3xl"
            >
              {closing.heading}
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <Link
              href={closing.primaryLink.href}
              className="inline-flex min-h-[44px] items-center justify-center border border-red-600 bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:border-red-700 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]"
            >
              {closing.primaryLink.label}
            </Link>
            <Link
              href={closing.secondaryLink.href}
              className="inline-flex min-h-[44px] items-center justify-center border border-white/30 px-6 py-3 text-sm font-semibold text-[#f5f5f5] transition hover:border-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]"
            >
              {closing.secondaryLink.label}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
