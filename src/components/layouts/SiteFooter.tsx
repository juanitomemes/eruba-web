import Image from "next/image";
import Link from "next/link";
import { PRIMARY_NAVIGATION, SITE_IDENTITY } from "@/lib/siteNavigation";

export default function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-neutral-800/80 bg-neutral-950 text-neutral-300">
      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-6 sm:py-10 lg:px-10">
        <div className="flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              aria-label={`${SITE_IDENTITY.companyName} - Inicio`}
              className="shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
            >
              <Image
                src={SITE_IDENTITY.logoSrc}
                alt=""
                width={44}
                height={44}
                className="h-11 w-11 object-contain"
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
                  className="inline-flex min-h-[36px] items-center text-sm text-neutral-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-7 border-t border-neutral-800/80 pt-5">
          <p className="text-xs text-neutral-400">
            © {currentYear} {SITE_IDENTITY.companyName}. Todos los derechos
            reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
