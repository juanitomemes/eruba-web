"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  PRIMARY_NAVIGATION,
  SITE_IDENTITY,
  isRouteActive,
} from "@/lib/siteNavigation";

const MOBILE_MENU_ID = "mobile-primary-navigation";
const DESKTOP_BREAKPOINT_QUERY = "(min-width: 1024px)";

export default function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const isHome = pathname === "/";
  const [openPath, setOpenPath] = useState<string | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const isMobileMenuOpen = openPath === pathname;

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPath(null);
        menuButtonRef.current?.focus();
      }
    };

    const desktopMedia = window.matchMedia(DESKTOP_BREAKPOINT_QUERY);
    const handleViewportChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setOpenPath(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    desktopMedia.addEventListener("change", handleViewportChange);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      desktopMedia.removeEventListener("change", handleViewportChange);
    };
  }, [isMobileMenuOpen]);

  const headerClassName = isHome
    ? isMobileMenuOpen
      ? "fixed inset-x-0 top-0 z-50 w-full bg-neutral-950 pt-[env(safe-area-inset-top)]"
      : "fixed inset-x-0 top-0 z-50 w-full bg-gradient-to-b from-neutral-950/85 via-neutral-950/35 to-transparent pt-[env(safe-area-inset-top)]"
    : "sticky top-0 z-50 w-full border-b border-neutral-800/80 bg-neutral-950/95 backdrop-blur-sm pt-[env(safe-area-inset-top)]";

  return (
    <header className={headerClassName}>
      <nav aria-label="Navegación principal" className="w-full">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] sm:px-6 lg:h-24 lg:px-10">
          <Link
            href="/"
            aria-label={`${SITE_IDENTITY.companyName} - Inicio`}
            onClick={() => setOpenPath(null)}
            className="group flex shrink-0 items-center gap-3 rounded-sm py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
          >
            <Image
              src={SITE_IDENTITY.logoSrc}
              alt=""
              width={52}
              height={52}
              priority
              className="h-12 w-12 shrink-0 object-contain lg:h-[52px] lg:w-[52px]"
            />
            <span
              aria-hidden="true"
              className="hidden min-[360px]:flex flex-col"
            >
              <span className="text-sm font-bold leading-none tracking-tight text-white transition-colors group-hover:text-neutral-100 sm:text-base">
                {SITE_IDENTITY.shortName}
              </span>
              <span className="mt-1 text-[10px] font-medium uppercase leading-none tracking-[0.18em] text-neutral-400">
                Drilling Consulting
              </span>
            </span>
          </Link>

          <ul className="hidden items-center gap-8 lg:flex">
            {PRIMARY_NAVIGATION.map((item) => {
              const active = isRouteActive(pathname, item.href);

              if (item.isPrimaryCta) {
                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={
                        active
                          ? "inline-flex items-center border border-red-500 bg-red-700 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
                          : "inline-flex items-center border border-red-600 bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-red-700 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
                      }
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              }

              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={
                      active
                        ? "border-b-2 border-red-600 pb-1 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
                        : "text-sm text-neutral-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
                    }
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <button
            ref={menuButtonRef}
            type="button"
            aria-label={
              isMobileMenuOpen
                ? "Cerrar menú de navegación"
                : "Abrir menú de navegación"
            }
            aria-expanded={isMobileMenuOpen}
            aria-controls={MOBILE_MENU_ID}
            onClick={() =>
              setOpenPath((prev) => (prev === pathname ? null : pathname))
            }
            className="flex h-11 w-11 shrink-0 flex-col items-center justify-center gap-[5px] rounded border border-white/15 bg-neutral-950/70 transition hover:border-white/30 lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
          >
            {isMobileMenuOpen ? (
              <span aria-hidden="true" className="relative block h-4 w-5">
                <span className="absolute left-0 top-1/2 h-px w-5 -translate-y-1/2 rotate-45 bg-white" />
                <span className="absolute left-0 top-1/2 h-px w-5 -translate-y-1/2 -rotate-45 bg-white" />
              </span>
            ) : (
              <>
                <span aria-hidden="true" className="h-px w-6 bg-white" />
                <span aria-hidden="true" className="h-px w-6 bg-white" />
              </>
            )}
          </button>
        </div>

        {isMobileMenuOpen && (
          <div
            id={MOBILE_MENU_ID}
            className="max-h-[calc(100dvh-4rem-env(safe-area-inset-top))] overflow-y-auto overscroll-contain border-y border-neutral-800 bg-neutral-950 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] shadow-2xl shadow-black/75 sm:px-6 lg:hidden"
          >
            <ul className="mx-auto flex max-w-7xl flex-col gap-1.5">
              {PRIMARY_NAVIGATION.map((item) => {
                const active = isRouteActive(pathname, item.href);

                if (item.isPrimaryCta) {
                  return (
                    <li key={item.id} className="pt-1">
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setOpenPath(null)}
                        className={
                          active
                            ? "flex min-h-[44px] items-center justify-between border border-red-500 bg-red-700 px-3.5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
                            : "flex min-h-[44px] items-center justify-between border border-red-600 bg-red-600 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:border-red-700 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
                        }
                      >
                        <span>{item.label}</span>
                        {active && (
                          <span className="text-xs font-medium uppercase tracking-[0.18em] text-red-100">
                            Actual
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                }

                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpenPath(null)}
                      className={
                        active
                          ? "flex min-h-[44px] items-center justify-between border-l-2 border-red-600 bg-neutral-900 px-3.5 py-2.5 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
                          : "flex min-h-[44px] items-center justify-between border-l-2 border-transparent px-3.5 py-2.5 text-sm text-neutral-300 transition hover:bg-neutral-900/70 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
                      }
                    >
                      <span>{item.label}</span>
                      {active && (
                        <span className="text-xs font-medium uppercase tracking-[0.18em] text-red-500">
                          Actual
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </nav>
    </header>
  );
}
