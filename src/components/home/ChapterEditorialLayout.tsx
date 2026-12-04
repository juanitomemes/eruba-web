import type { ReactNode } from "react";
import type { LayoutProfile } from "@/lib/experienceLayout";

interface ChapterEditorialLayoutProps {
  layoutProfile: LayoutProfile;
  children: ReactNode;
  /** Allows Hero slightly wider desktop measure while keeping chapters 02-06 tight on left */
  wideMeasure?: boolean;
}

/**
 * Shared editorial container used by all six immersive narrative chapters.
 * Unifies horizontal margins, vertical placement, and readable line lengths
 * across desktop_wide, desktop_constrained, compact_portrait, and compact_landscape.
 */
export default function ChapterEditorialLayout({
  layoutProfile,
  children,
  wideMeasure = false,
}: ChapterEditorialLayoutProps) {
  if (layoutProfile === "compact_portrait") {
    return (
      <div className="flex h-full w-full items-start overflow-visible px-5 pt-3 pb-5 sm:items-center sm:px-8 sm:py-6">
        <div className="mx-auto w-full max-w-xl">{children}</div>
      </div>
    );
  }

  if (layoutProfile === "compact_landscape") {
    return (
      <div className="flex h-full w-full items-center overflow-visible px-5 pt-12 pb-3">
        <div className="w-full max-w-md">{children}</div>
      </div>
    );
  }

  // desktop_wide and desktop_constrained
  const measureClass = wideMeasure
    ? layoutProfile === "desktop_constrained"
      ? "max-w-xl"
      : "max-w-2xl"
    : layoutProfile === "desktop_constrained"
      ? "max-w-md"
      : "max-w-lg";

  return (
    <div className="flex h-full w-full items-center">
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
        <div className={measureClass}>{children}</div>
      </div>
    </div>
  );
}
