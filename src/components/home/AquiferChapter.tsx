import Link from "next/link";
import ChapterEditorialLayout from "./ChapterEditorialLayout";
import { DRILLING_CONTENT } from "@/lib/drillingContent";
import type { LayoutProfile } from "@/lib/experienceLayout";

interface AquiferChapterProps {
  layoutProfile?: LayoutProfile;
}

/**
 * Chapter 06: El acuífero (Final immersive HTML narrative chapter)
 * Renders inside the shared ChapterEditorialLayout region across all profiles.
 */
export default function AquiferChapter({
  layoutProfile = "desktop_wide",
}: AquiferChapterProps) {
  const { aquifer } = DRILLING_CONTENT;
  const isLandscapeCompact = layoutProfile === "compact_landscape";

  return (
    <ChapterEditorialLayout layoutProfile={layoutProfile}>
      <p
        className={
          isLandscapeCompact
            ? "mb-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-neutral-400"
            : "mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-neutral-400 md:mb-4 md:text-sm"
        }
      >
        {aquifer.eyebrow}
      </p>
      <div
        className={
          isLandscapeCompact
            ? "mb-3 h-[2px] w-10 bg-red-600"
            : "mb-4 h-[2px] w-12 bg-red-600 md:mb-6"
        }
      />
      <h2
        className={
          isLandscapeCompact
            ? "text-xl font-black leading-tight text-white"
            : "text-2xl font-black leading-tight text-white sm:text-3xl md:text-4xl lg:text-5xl"
        }
      >
        {aquifer.headline}
      </h2>
      <p
        className={
          isLandscapeCompact
            ? "mt-2.5 max-w-md text-xs leading-relaxed text-neutral-300"
            : "mt-4 max-w-md text-sm leading-relaxed text-neutral-300 sm:text-base md:mt-5 md:text-lg"
        }
      >
        {aquifer.body}
      </p>

      {aquifer.primaryCta.isDestinationReady && (
        <div className="pointer-events-auto mt-6">
          <Link
            href={aquifer.primaryCta.destination}
            className="inline-flex items-center justify-center bg-red-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
          >
            {aquifer.primaryCta.label}
          </Link>
        </div>
      )}

      <p
        className={
          isLandscapeCompact
            ? "mt-3 max-w-md text-[11px] leading-relaxed text-neutral-400"
            : "mt-5 max-w-md text-xs leading-relaxed text-neutral-400 md:mt-7"
        }
      >
        {aquifer.disclaimer}
      </p>
    </ChapterEditorialLayout>
  );
}
