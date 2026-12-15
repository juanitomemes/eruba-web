import { ABOUT_CONTENT } from "@/lib/aboutContent";

/**
 * Section 04: Valores
 * Typography-led numbered editorial list preserving exact names and official order
 * without inventing descriptions.
 */
export default function CorporateValues() {
  const { values } = ABOUT_CONTENT;

  return (
    <section
      aria-labelledby="values-heading"
      className="border-t border-neutral-800/80 py-16 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.26em] text-neutral-400">
            {values.eyebrow}
          </p>
          <div className="mb-6 h-[2px] w-12 bg-red-600" aria-hidden="true" />
          <h2
            id="values-heading"
            className="text-3xl font-black leading-tight tracking-tight text-[#f5f5f5] sm:text-4xl"
          >
            {values.heading}
          </h2>
        </div>

        <ol className="mt-10 grid grid-cols-1 border-t border-neutral-800/80 md:grid-cols-2 md:gap-x-12 lg:mt-12">
          {values.items.map((value) => (
            <li
              key={value.name}
              className="flex items-baseline gap-5 border-b border-neutral-800/80 py-5 sm:py-6"
            >
              <span className="font-mono text-xs font-semibold tracking-[0.18em] text-red-500">
                {value.number}
              </span>
              <span
                className="h-px w-4 shrink-0 self-center bg-red-600/70"
                aria-hidden="true"
              />
              <span className="text-2xl font-bold tracking-tight text-[#f5f5f5] sm:text-3xl">
                {value.name}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
