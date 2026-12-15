import { ABOUT_CONTENT } from "@/lib/aboutContent";

/**
 * Section 05: Equipo multidisciplinario
 *
 * Publication authorization gate:
 * Individual team profiles from DRAFT_TEAM_PROFILES are intentionally NOT imported or
 * rendered while membership confirmation, publication consent, and authentic portraits
 * are pending (Sprint S08-02). This prevents leaking unconfirmed draft data into the
 * rendered HTML or client payload.
 */
export default function MultidisciplinaryTeam() {
  const { team } = ABOUT_CONTENT;

  return (
    <section
      aria-labelledby="team-heading"
      className="border-t border-neutral-800/80 py-16 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-10">
        <div className="max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.26em] text-neutral-400">
            {team.eyebrow}
          </p>
          <div className="mb-6 h-[2px] w-12 bg-red-600" aria-hidden="true" />
          <h2
            id="team-heading"
            className="text-3xl font-black leading-tight tracking-tight text-[#f5f5f5] sm:text-4xl"
          >
            {team.heading}
          </h2>
          <p className="mt-4 text-lg font-semibold leading-snug text-neutral-200 sm:text-xl">
            {team.subtitle}
          </p>
        </div>

        <div className="mt-8 max-w-3xl border border-neutral-800/90 bg-[#181818] p-6 sm:p-8">
          <p className="max-w-[65ch] text-base leading-relaxed text-neutral-300 sm:leading-7">
            {team.neutralSummary}
          </p>
        </div>
      </div>
    </section>
  );
}
