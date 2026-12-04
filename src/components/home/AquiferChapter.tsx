import { DRILLING_CONTENT } from "@/lib/drillingContent";

/**
 * Chapter 06: El acuífero (Final immersive HTML narrative chapter)
 *
 * Semantic & visual layout:
 * - Desktop: Left-aligned narrative block preserving right-hand 3D stage and negative space.
 * - Compact / Mobile: Single coordinated editorial block without dense cards or critical clipping.
 * - CTA Policy: Preserves editorial CTA configuration in DRILLING_CONTENT.aquifer.primaryCta and
 *   renders a clickable link only once `isDestinationReady` confirms a live target section.
 */
export default function AquiferChapter() {
  const { aquifer } = DRILLING_CONTENT;

  return (
    <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
      <div className="max-w-lg">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-neutral-400 md:text-sm">
          {aquifer.eyebrow}
        </p>
        <div className="mb-6 h-[2px] w-12 bg-red-600" />
        <h2 className="text-2xl font-black leading-tight text-white sm:text-3xl md:text-4xl lg:text-5xl">
          {aquifer.headline}
        </h2>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-neutral-300 sm:text-base md:text-lg">
          {aquifer.body}
        </p>

        {aquifer.primaryCta.isDestinationReady && (
          <div className="pointer-events-auto mt-7">
            <a
              href={aquifer.primaryCta.destination}
              className="inline-flex items-center justify-center bg-red-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
            >
              {aquifer.primaryCta.label}
            </a>
          </div>
        )}

        <p className="mt-7 max-w-md text-xs leading-relaxed text-neutral-500">
          {aquifer.disclaimer}
        </p>
      </div>
    </div>
  );
}
