import Link from "next/link";
import ChapterEditorialLayout from "./ChapterEditorialLayout";
import { DRILLING_CONTENT } from "@/lib/drillingContent";
import type { LayoutProfile } from "@/lib/experienceLayout";

interface HeroProps {
  layoutProfile?: LayoutProfile;
}

/**
 * Chapter 01: Hero
 * Renders inside the shared ImmersiveViewport editorial region; global navigation
 * is mounted independently by SiteHeader in RootLayout.
 */
export default function Hero({ layoutProfile = "desktop_wide" }: HeroProps) {
  const { hero } = DRILLING_CONTENT;
  const isLandscapeCompact = layoutProfile === "compact_landscape";

  return (
    <section
      aria-labelledby="hero-title"
      className="relative h-full w-full text-white"
    >
      <ChapterEditorialLayout layoutProfile={layoutProfile} wideMeasure>
        <div className="pointer-events-auto">
          <p
            className={
              isLandscapeCompact
                ? "mb-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-neutral-400"
                : "mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-neutral-400 md:mb-4 md:text-sm"
            }
          >
            {hero.eyebrow}
          </p>
          <div
            className={
              isLandscapeCompact
                ? "mb-3 h-[2px] w-10 bg-red-600"
                : "mb-4 h-[2px] w-12 bg-red-600 md:mb-6"
            }
          />

          <h1
            id="hero-title"
            className={
              isLandscapeCompact
                ? "text-2xl font-black leading-[1.08] tracking-tight"
                : "text-[26px] font-black leading-[1.06] tracking-tight sm:text-4xl md:text-5xl lg:text-6xl"
            }
          >
            {hero.title}{" "}
            <span className="text-white">{hero.titleHighlight}</span>
          </h1>

          <p
            className={
              isLandscapeCompact
                ? "mt-3 max-w-md text-xs leading-relaxed text-neutral-300"
                : "mt-4 max-w-lg text-sm leading-relaxed text-neutral-300 sm:text-base md:mt-6 md:text-lg"
            }
          >
            {hero.body}
          </p>

          <div
            className={
              isLandscapeCompact
                ? "mt-4 flex flex-row flex-wrap items-center gap-2.5"
                : "mt-5 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:items-center sm:gap-3.5"
            }
          >
            <Link
              href="/nosotros"
              className={
                isLandscapeCompact
                  ? "inline-flex items-center justify-center bg-red-600 px-4 py-2 text-xs font-semibold transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
                  : "inline-flex items-center justify-center bg-red-600 px-5 py-3 text-sm font-semibold transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 sm:px-6 sm:py-3.5"
              }
            >
              {hero.ctaPrimary}
            </Link>
            <Link
              href="/contacto"
              className={
                isLandscapeCompact
                  ? "inline-flex items-center justify-center border border-white/30 px-4 py-2 text-xs font-semibold transition hover:border-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
                  : "inline-flex items-center justify-center border border-white/30 px-5 py-3 text-sm font-semibold transition hover:border-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 sm:px-6 sm:py-3.5"
              }
            >
              {hero.ctaSecondary}
            </Link>
          </div>
        </div>
      </ChapterEditorialLayout>

      {(layoutProfile === "desktop_wide" ||
        layoutProfile === "desktop_constrained") && (
        <div
          aria-hidden="true"
          className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 items-center gap-3 text-xs uppercase tracking-[0.2em] text-neutral-400 lg:flex"
        >
          <span className="h-8 w-px bg-red-600" />
          {hero.scrollHint}
        </div>
      )}
    </section>
  );
}
