import {
  ABOUT_CONTENT,
  type EditorialPillarBlock,
  type EditorialTextSegment,
} from "@/lib/aboutContent";

function renderSegments(segments: readonly EditorialTextSegment[]) {
  return segments.map((segment, index) =>
    segment.emphasis ? (
      <strong key={index} className="font-semibold text-[#f5f5f5]">
        {segment.text}
      </strong>
    ) : (
      <span key={index}>{segment.text}</span>
    )
  );
}

function EditorialPillar({ block }: { block: EditorialPillarBlock }) {
  const headingId = `${block.id}-heading`;

  return (
    <article
      aria-labelledby={headingId}
      className="flex flex-col border border-neutral-800/90 bg-[#181818] p-7 sm:p-10"
    >
      <div className="mb-6 h-[2px] w-10 bg-red-600" aria-hidden="true" />
      <h2 id={headingId}>
        <span className="block text-xs font-semibold uppercase tracking-[0.24em] text-neutral-400">
          {block.label}
        </span>
        <span className="mt-3 block text-2xl font-black leading-tight tracking-tight text-[#f5f5f5] sm:text-3xl">
          {block.headline}
        </span>
      </h2>

      <div className="mt-6 space-y-5">
        {block.paragraphs.map((segments, index) => (
          <p
            key={index}
            className="max-w-[60ch] text-base leading-relaxed text-neutral-300 sm:leading-7"
          >
            {renderSegments(segments)}
          </p>
        ))}
      </div>
    </article>
  );
}

/**
 * Sections 02 & 03: Misión y Visión
 * Two complementary editorial panels with semantic strong emphasis.
 */
export default function MissionVision() {
  const { mission, vision } = ABOUT_CONTENT;

  return (
    <section
      aria-label="Misión y Visión"
      className="border-t border-neutral-800/80 py-16 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
          <EditorialPillar block={mission} />
          <EditorialPillar block={vision} />
        </div>
      </div>
    </section>
  );
}
