/**
 * Centralized navigation and verified corporate identity configuration for Eru-BA V1.0.
 * Consumed by SiteHeader, SiteFooter, and shared navigation helpers.
 */

export type SiteRouteId = "home" | "about" | "disciplines" | "contact";

export type SiteRoutePath = "/" | "/nosotros" | "/disciplinas" | "/contacto";

export interface SiteNavItem {
  readonly id: SiteRouteId;
  readonly label: string;
  readonly href: SiteRoutePath;
  /** Highlights the primary conversion route in the global header */
  readonly isPrimaryCta?: boolean;
}

export const SITE_ROUTES = {
  home: "/",
  about: "/nosotros",
  disciplines: "/disciplinas",
  contact: "/contacto",
} as const satisfies Record<SiteRouteId, SiteRoutePath>;

export const PRIMARY_NAVIGATION: readonly SiteNavItem[] = [
  {
    id: "home",
    label: "Inicio",
    href: SITE_ROUTES.home,
  },
  {
    id: "about",
    label: "Nosotros",
    href: SITE_ROUTES.about,
  },
  {
    id: "disciplines",
    label: "Disciplinas",
    href: SITE_ROUTES.disciplines,
  },
  {
    id: "contact",
    label: "Contacto",
    href: SITE_ROUTES.contact,
    isPrimaryCta: true,
  },
] as const;

export const SITE_IDENTITY = {
  companyName: "Eru-BA Drilling Consulting",
  shortName: "Eru-BA",
  logoSrc: "/images/Logotipo_Eru-BA.png",
  logoAlt: "Eru-BA Drilling Consulting",
  location: "Querétaro, México",
  coverage: "Cobertura en la República Mexicana",
} as const;

export function isRouteActive(
  pathname: string | null | undefined,
  href: SiteRoutePath
): boolean {
  if (!pathname) return false;
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
