import ChapterEditorialLayout from "./ChapterEditorialLayout";
import { DRILLING_CONTENT } from "@/lib/drillingContent";
import type { LayoutProfile } from "@/lib/experienceLayout";

interface SubsurfaceChapterProps {
  layoutProfile?: LayoutProfile;
}

export default function SubsurfaceChapter({
  layoutProfile = "desktop_wide",
}: SubsurfaceChapterProps) {
  const { subsurface } = DRILLING_CONTENT;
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
        {subsurface.eyebrow}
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
            ? "text-2xl font-black leading-tight text-white"
            : "text-2xl font-black leading-tight text-white sm:text-3xl md:text-4xl lg:text-5xl"
        }
      >
        {subsurface.headline}
      </h2>
      <p
        className={
          isLandscapeCompact
            ? "mt-3 max-w-md text-xs leading-relaxed text-neutral-300"
            : "mt-4 max-w-md text-sm leading-relaxed text-neutral-300 sm:text-base md:mt-6 md:text-lg"
        }
      >
        {subsurface.body}
      </p>
      <p
        className={
          isLandscapeCompact
            ? "mt-3 max-w-md text-[11px] leading-relaxed text-neutral-500"
            : "mt-5 max-w-md text-xs leading-relaxed text-neutral-500 md:mt-8"
        }
      >
        Visualización conceptual del subsuelo; no representa una formación
        geológica ni un proyecto específico.
      </p>
    </ChapterEditorialLayout>
  );
}
