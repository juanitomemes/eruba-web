import { ABOUT_CONTENT } from "@/lib/aboutContent";

/**
 * Section 01: Quiénes somos (Institutional Introduction)
 * Typography-led industrial editorial composition. Photo region is omitted gracefully
 * until an authentic authorized institutional photograph is supplied.
 */
export default function AboutIntro() {
  const { introduction } = ABOUT_CONTENT;

  return (
    <section
      aria-labelledby="about-intro-heading"
      className="py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-10">
        <div className="max-w-4xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.26em] text-neutral-400 sm:text-sm">
            {introduction.eyebrow}
          </p>
          <div className="mb-6 h-[2px] w-12 bg-red-600" aria-hidden="true" />
          <h1
            id="about-intro-heading"
            className="text-3xl font-black leading-[1.08] tracking-tight text-[#f5f5f5] sm:text-4xl md:text-5xl lg:text-6xl"
          >
            {introduction.headline}
          </h1>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:mt-14 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="space-y-6 lg:col-span-8">
            {introduction.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className="max-w-[66ch] text-base leading-relaxed text-neutral-300 sm:text-lg sm:leading-8"
              >
                {paragraph}
              </p>
            ))}
          </div>

          <aside
            aria-label="Indicadores verificados de trayectoria"
            className="border border-neutral-800/90 bg-[#181818] p-6 sm:p-8 lg:col-span-4"
          >
            <div className="mb-6 h-[2px] w-10 bg-red-600" aria-hidden="true" />
            <dl className="divide-y divide-neutral-800/90">
              {introduction.highlights.map((item) => (
                <div
                  key={item.id}
                  className="py-5 first:pt-0 last:pb-0"
                >
                  <dt className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">
                    {item.label}
                  </dt>
                  <dd className="mt-2 text-3xl font-black tracking-tight text-[#f5f5f5] sm:text-4xl">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
}
