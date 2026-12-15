import Image from "next/image";
import Link from "next/link";
import { PRIMARY_NAVIGATION, SITE_IDENTITY } from "@/lib/siteNavigation";

export default function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-neutral-800/80 bg-neutral-950 text-neutral-300">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <Link
              href="/"
              aria-label={`${SITE_IDENTITY.shortName} - Inicio`}
              className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
            >
              <Image
                src={SITE_IDENTITY.logoSrc}
                alt={SITE_IDENTITY.logoAlt}
                width={40}
                height={40}
                className="h-auto w-[40px]"
              />
            </Link>
            <div>
              <p className="text-sm font-semibold tracking-tight text-white">
                {SITE_IDENTITY.companyName}
              </p>
              <p className="mt-1 text-xs text-neutral-400">
                {SITE_IDENTITY.location} · {SITE_IDENTITY.coverage}
              </p>
            </div>
          </div>

          <ul
            aria-label="Enlaces del sitio"
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            {PRIMARY_NAVIGATION.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="text-sm text-neutral-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 border-t border-neutral-800/80 pt-6">
          <p className="text-xs text-neutral-500">
            © {currentYear} {SITE_IDENTITY.companyName}. Todos los derechos
            reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
