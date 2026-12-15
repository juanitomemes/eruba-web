# Implementación de Fase 07 — Arquitectura Multipágina y Navegación Corporativa

**Tarea:** `ERUBA-WEB-S07-01` (Revisión 2)  
**Proyecto:** Eru-BA Drilling Consulting  
**Versión:** V1.0  
**Rama:** `feature/web-v1` (base preservada: `feature/scroll-experience`)  
**Idioma:** `es-MX`

---

## 1. Alcance Aprobado V1.0

Se ejecutó la transición controlada de una arquitectura de página única de 12 capítulos a una arquitectura multipágina de 4 rutas principales, documentada formalmente en [web-v1-scope.md](file:///c:/Users/coron/Documents/eruba-web/docs/web-v1-scope.md):

- **`/` (Inicio):** Conserva intactos los 6 capítulos inmersivos aprobados (`01 Hero` a `06 El acuífero`) más su alternativa documental accesible (`StaticDrillingExperience`), cerrando con el pie de página global compacto (`SiteFooter`). No se añaden secciones corporativas largas debajo del *scrollytelling*.
- **`/nosotros` (Nosotros):** Ruta corporativa independiente (*Server Component*), actualmente en desarrollo interno (`noindex`).
- **`/disciplinas` (Disciplinas):** Ruta corporativa independiente (*Server Component*), actualmente en desarrollo interno (`noindex`).
- **`/contacto` (Contacto):** Ruta corporativa independiente (*Server Component*), actualmente en desarrollo interno (`noindex`).

---

## 2. Arquitectura de Rutas y Layout Compartido

| Archivo | Tipo | Responsabilidad |
|---|---|---|
| `src/app/layout.tsx` | Server Component | `lang="es-MX"`, fuentes `Geist` y `Geist_Mono`, metadatos base de inicio, montaje único global de `SiteHeader` y `SiteFooter`. |
| `src/app/page.tsx` | Server Component | Landmark único `<main className="flex-1">` con `<DrillingExperience />`. |
| `src/app/nosotros/page.tsx` | Server Component | Ruta `/nosotros` sobre `CorporatePageShell`, contenido honesto de desarrollo interno, `robots: { index: false, follow: false }`. |
| `src/app/disciplinas/page.tsx` | Server Component | Ruta `/disciplinas` sobre `CorporatePageShell`, contenido honesto de desarrollo interno, `robots: { index: false, follow: false }`. |
| `src/app/contacto/page.tsx` | Server Component | Ruta `/contacto` sobre `CorporatePageShell`, contenido honesto de desarrollo interno con ubicación/cobertura verificada, `robots: { index: false, follow: false }`. |
| `src/components/layouts/CorporatePageShell.tsx` | Server Component | Contenedor semántico compartido (`<main>` único, `<h1>` único, ancho `max-w-7xl`, estética industrial rojo/blanco/negro) sin dependencias de WebGL ni `ScrollTrigger`. |

---

## 3. Configuración Centralizada de Navegación (`src/lib/siteNavigation.ts`)

- Define los tipos explícitos `SiteRouteId`, `SiteRoutePath` y `SiteNavItem`.
- Exporta `SITE_ROUTES`, `PRIMARY_NAVIGATION` (las 4 rutas oficiales: `Inicio`, `Nosotros`, `Disciplinas`, `Contacto`), `SITE_IDENTITY` (únicamente datos verificados) y el helper `isRouteActive(pathname, href)`.
- Tanto `SiteHeader` como `SiteFooter` consumen `PRIMARY_NAVIGATION` y `SITE_IDENTITY` con `next/link`, eliminando literales duplicados y enlaces obsoletos (`#servicios`, `#experiencia`, `#proyectos`, `#equipo`, `#conocimiento`, `#contacto`).

---

## 4. Integración y Desacoplamiento de Encabezado (`SiteHeader.tsx` y `Navbar.tsx`)

- `SiteHeader.tsx` (*Client Component* ligero) se monta **una sola vez** en `src/app/layout.tsx`.
- `Navbar.tsx` se mantiene como reexportación de compatibilidad hacia `SiteHeader` sin duplicar código.
- Se eliminó `<Navbar />` y `heroHeaderRef` de `DrillingExperience.tsx` y `<Navbar />` de `StaticDrillingExperience.tsx`; `headerSlot` en `ImmersiveViewport.tsx` quedó opcional.
- **Comportamiento en `/`:** `fixed inset-x-0 top-0 z-50` con degradado superior sutil (`bg-gradient-to-b from-neutral-950/85 via-neutral-950/35 to-transparent`) para interferencia visual mínima, sin depender de `ScrollTrigger`, sin quedar dentro de contenedores `aria-hidden`/`inert` y sin introducir actualizaciones de estado React por frame de scroll.
- **Comportamiento en rutas corporativas:** `sticky top-0 z-50` con borde inferior sutil y fondo sólido translúcido (`bg-neutral-950/95 backdrop-blur-sm`).
- **Ajuste de seguridad de contenido (`DrillingExperience.tsx`):** `checkEditorialOverflow` descuenta `96px` de despeje del encabezado en perfiles de escritorio (`isDesktopLayout`) para evitar colisiones con la barra global en alturas restringidas.
- **Indicación accesible de ruta activa:** `aria-current="page"` y estilo diferenciado en escritorio y móvil.

---

## 5. Navegación Móvil Accesible (Nivel Base S07-01)

- Se eliminó el botón hamburguesa no funcional previo.
- Implementación ligera tipo *disclosure* no modal sin dependencias externas ni bloqueo de scroll:
  - Botón `h-11 w-11` (`44x44px`) con `aria-expanded`, `aria-controls="mobile-primary-navigation"` y `aria-label` dinámico.
  - Expone las 4 rutas (`Inicio`, `Nosotros`, `Disciplinas`, `Contacto`) con áreas táctiles `min-h-[44px]` e indicación visual/accesible de ruta activa.
  - Soporte de teclado: `Escape` cierra el menú y devuelve el foco al botón disparador; foco visible preservado.
  - Cierre automático al navegar de ruta (mediante estado vinculado a `pathname`, sin efectos redundantes) y al pulsar cualquier enlace.
  - Un único landmark `<nav aria-label="Navegación principal">` en todo el documento.

---

## 6. Pie de Página Global (`SiteFooter.tsx`)

- *Server Component* compacto montado en `src/app/layout.tsx`.
- Incluye exclusivamente información verificada: logotipo original de Eru-BA, nombre corporativo (`Eru-BA Drilling Consulting`), ubicación (`Querétaro, México`), cobertura (`Cobertura en la República Mexicana`), enlaces principales de `PRIMARY_NAVIGATION` y aviso de derechos reservados.
- En `/` aparece de forma natural al término de `DrillingExperience` (o `StaticDrillingExperience`) sin secciones corporativas extensas intermedias.

---

## 7. Migración de Enlaces en Inicio y Política de CTA

- **`Hero.tsx` y `StaticDrillingExperience.tsx`:**
  - `#experiencia` → `<Link href="/nosotros">` (*Conocer Eru-BA*).
  - `#contacto` → `<Link href="/contacto">` (*Hablemos de un proyecto*).
- **`drillingContent.ts`, `AquiferChapter.tsx` y `StaticDrillingExperience.tsx`:**
  - `aquifer.primaryCta.destination` actualizado de `"#contacto"` a `"/contacto"` usando `<Link>`.
  - `isDestinationReady` permanece en `false` por política explícita: el CTA *"Hablemos de tu proyecto"* del Capítulo 06 solo se activará cuando `/contacto` cuente con un canal de contacto funcional (Fase 10) o en calibración aprobada de `S07-02`.
- **Servicios:** Permanecen dentro de la narrativa de `/` (Capítulo 05) sin ruta separada y sin mapearse a `/disciplinas`.

---

## 8. Aislamiento de Rutas Inmersivas y Ciclo de Vida de Escena

- `DrillingExperience` y el import dinámico de `DrillingScene` (`ssr: false`) existen únicamente bajo `src/app/page.tsx`.
- Las rutas corporativas (`/nosotros`, `/disciplinas`, `/contacto`) no importan `DrillingExperience`, `DrillingScene`, `gsap/ScrollTrigger` ni `@react-three/fiber`.
- Al desmontarse `/` por navegación a una ruta corporativa:
  - `DrillingExperience` ejecuta `trigger.kill()`, limpia `ResizeObserver` y listeners `focusout`/`resize`.
  - `DrillingScene` desmonta `<Canvas>`, limpia `visibilitychange`, `IntersectionObserver` y `webglcontextlost`.
  - `TriconeBit`, `Ground` y `AquiferFormation` ejecutan `dispose()` sobre sus materiales, geometrías procedurales y `CanvasTexture` propios, preservando la caché del cargador donde corresponde.
- La suspensión fuera de pantalla (`frameloop="never"` vía `IntersectionObserver` con `rootMargin: "120px 0px"`) se preserva intacta cuando el usuario llega al pie de página de `/`.

---

## 9. Política de Indexación Temporal (SEO Base)

- `/`: preserva exactamente el `<title>` y `<meta name="description">` corporativos aprobados.
- `/nosotros`, `/disciplinas`, `/contacto`: poseen títulos y descripciones específicas de ruta y `robots: { index: false, follow: false }` durante el desarrollo interno.
- No se inventaron dominios canónicos, sitemaps, imágenes Open Graph ni datos estructurados (diferidos a Fase 11).

---

## 10. Resultados Reales de Validación

### Verificaciones Ejecutadas (PASS)
- **ESLint (`npm run lint` vía `C:\nvm4w\nodejs\npm.cmd`):** PASS (0 errores, 0 advertencias).
- **TypeScript (`tsc --noEmit`):** PASS (código 0).
- **Build de Producción (`next build` — Next.js 16.3.5 Turbopack):** PASS; prerender estático de `/`, `/nosotros`, `/disciplinas`, `/contacto` y `/_not-found`.
- **Integridad de Diff (`git diff --check`):** PASS (código 0).
- **Matriz de Rutas HTTP y Estructura SSR (servidor `next start` local):**
  - `/`: HTTP `200`, `1 main`, `1 h1`, `1 nav principal`, `1 footer`, `lang="es-MX"`, sin `noindex`, sin enlaces obsoletos.
  - `/nosotros`: HTTP `200`, `1 main`, `1 h1`, `1 nav principal`, `1 footer`, `lang="es-MX"`, `noindex, nofollow`, sin enlaces obsoletos, `0` referencias a escena inmersiva en los `8` *chunks* JS servidos.
  - `/disciplinas`: HTTP `200`, `1 main`, `1 h1`, `1 nav principal`, `1 footer`, `lang="es-MX"`, `noindex, nofollow`, sin enlaces obsoletos, `0` referencias a escena inmersiva en los `8` *chunks* JS servidos.
  - `/contacto`: HTTP `200`, `1 main`, `1 h1`, `1 nav principal`, `1 footer`, `lang="es-MX"`, `noindex, nofollow`, sin enlaces obsoletos, `0` referencias a escena inmersiva en los `8` *chunks* JS servidos.
- **Integridad SHA-256 de Activos Protegidos:**
  - `public/models/tricone-bit.glb`: `8791C48DA4E09F57476029B3B63A0BFCF449B19596F6E9AE2D73FC87EE8218AE` (sin cambios)
  - `public/models/tricone-bit.optimized.glb`: `6B800A3644F801B48FD53FA896C33988299946D7C309C0C70109A005DE73FBCD` (sin cambios)
  - `public/environments/studio.hdr`: `29267A4AA8C10DE26CAE758E4E3C4DAADDE88673798666AD657724BAB7224A35` (sin cambios)
  - `public/images/Logotipo_Eru-BA.png`: `9ECA8AC72816C9401881C29A1FBBBC16C77DF6BC45EB1A7BB2C21D90F7A60625` (sin cambios)
- **Dependencias:** `package.json` y `package-lock.json` sin modificaciones (`0` nuevas dependencias).

### Pruebas Interactivas en Navegador (`NOT_TESTED`)
La automatización directa en Chrome no estuvo disponible (`DevToolsActivePort` ausente). Se requiere verificación manual breve sobre `npm run build && npm run start` (o `next dev`):
1. Entrar directamente a `/nosotros`, `/disciplinas` y `/contacto` en DevTools Network y confirmar `0` solicitudes a `.glb`/`.hdr` y `0` elementos `<canvas>`.
2. Navegar entre las 4 rutas, refrescar cada ruta directamente y probar botones Atrás/Adelante del navegador.
3. En `390x844` y `844x390`, abrir/cerrar menú móvil con clic y tecla `Escape`, y confirmar cierre automático al seleccionar una ruta.
4. En `1920x1080`, `1280x720`, `1024x768`, `768x1024`, `390x844` y `844x390`, completar scroll inmersivo ida/vuelta, salir de `/` durante Ingeniería y Acuífero, regresar a `/` y comprobar que no se duplican contextos WebGL ni hay solapamiento crítico con el encabezado.
5. Verificar modo `prefers-reduced-motion` y botón de lectura estática accesible.

---

## 11. Refinamiento Final y Cierre de Fase 07 (`ERUBA-WEB-S07-02`)

Tras la aprobación del Sprint `S07-01` (commit `1bb5fba` y verificación manual `7/7` del usuario), se ejecutó el refinamiento controlado de la navegación global en `ERUBA-WEB-S07-02`:

### 11.1 Decisión Final de Encabezado
- Se consolidó la estrategia de **encabezado global persistente** sin animación contextual ni `ScrollTrigger` adicional, evitando complejidad arquitectónica innecesaria y preservando intacta la composición inmersiva aprobada.
- Alturas finales sin cambios: `64px` (`h-16`) en móvil/tablet y `96px` (`lg:h-24`) en escritorio, con soporte de `env(safe-area-inset-top)`, `env(safe-area-inset-left)` y `env(safe-area-inset-right)`.

### 11.2 Visibilidad de Marca en Cabecera (`SiteHeader.tsx`)
- Logotipo original (`public/images/Logotipo_Eru-BA.png`, `320×320`, proporción `1:1`) preservado sin recortes ni alteración cromática, escalado moderadamente a `48px` (`h-12 w-12`) en compacto y `52px` (`lg:h-[52px] lg:w-[52px]`) en escritorio.
- Se incorporó un *wordmark* tipográfico sobrio separado del logotipo (`Eru-BA` / `Drilling Consulting`) visible a partir de `360px` (`hidden min-[360px]:flex flex-col`), oculto en anchos ultrarreducidos para proteger el espacio libre.
- Accesibilidad sin anuncios duplicados: `<Link aria-label="Eru-BA Drilling Consulting - Inicio">` con `<Image alt="" />` y *wordmark* marcado con `aria-hidden="true"`.

### 11.3 Jerarquía CTA de Contacto (`SiteHeader.tsx`)
- `Contacto` permanece como `<Link href="/contacto">` real con acento permanente en rojo corporativo (`bg-red-600`, `hover:bg-red-700`, texto blanco de alto contraste) tanto en escritorio como en menú móvil.
- En ruta activa (`/contacto`), mantiene `aria-current="page"` y distinción visual sutil (`bg-red-700 border-red-500 ring-1 ring-white/25`).
- `/contacto` continúa marcada con `noindex` y sin formulario funcional hasta la Fase 10.

### 11.4 Refinamiento del Menú Móvil (`SiteHeader.tsx`)
- Conserva el patrón *disclosure* no modal (`aria-expanded`, `aria-controls="mobile-primary-navigation"`, `Escape` con restauración de foco y objetivos táctiles `>= 44px`).
- Mejoras incorporadas:
  - Cierre automático al cruzar al breakpoint de escritorio (`matchMedia("(min-width: 1024px)")`).
  - Cierre garantizado al pulsar la ruta actual o el logotipo.
  - Desbordamiento interno seguro para *landscape* corto (`844×390`, `667×375`) mediante `max-h-[calc(100dvh-4rem-env(safe-area-inset-top))] overflow-y-auto overscroll-contain` y márgenes *safe-area*.
  - Separación visual nítida respecto a la escena 3D (`bg-neutral-950`, bordes superior/inferior y sombra).
  - Menú cerrado completamente desmontado del DOM (no enfocable por teclado).

### 11.5 Estrategia de Despeje de Cabecera y Ajustes de Pie de Página
- **Despeje de cabecera:** Se verificó que `headerClearance = 96` en `DrillingExperience.tsx` y `pt-28` en `StaticDrillingExperience.tsx` coinciden exactamente con las alturas actuales de `SiteHeader` (`64px` / `96px`); no se realizaron cambios especulativos en el bloque inmersivo.
- **Pie de página (`SiteFooter.tsx`):** Logotipo equilibrado a `44×44px` (`alt=""` bajo `aria-label` único), áreas táctiles mejoradas en enlaces (`min-h-[36px]`) y contraste reforzado del aviso de derechos reservados (`text-neutral-400` sobre `bg-neutral-950`), conservando diseño compacto y solo datos verificados.

### 11.6 Validación de `S07-02`
- `npm run lint` (vía `C:\nvm4w\nodejs\npm.cmd`): **PASS** (0 errores, 0 advertencias).
- `tsc --noEmit`: **PASS** (código 0).
- `next build` (Next.js 16.3.5 Turbopack): **PASS** (`/`, `/nosotros`, `/disciplinas`, `/contacto`, `/_not-found`).
- `git diff --check`: **PASS** (código 0).
- Servidor de producción (`next start`): HTTP `200` en las 4 rutas con `header=1`, `main=1`, `h1=1`, `primaryNav=1`, `footer=1`, `noindex` solo en rutas corporativas, `0` enlaces obsoletos y *wordmark* presente.
- Integridad SHA-256 de los 4 activos protegidos: **SIN CAMBIOS**.
- Validación interactiva automatizada en navegador: **`NOT_TESTED`** (Chrome remote debugging no disponible; requiere lista de verificación manual breve en los viewports objetivo).

### 11.7 Estado de Cierre de Fase 07 y Preparación para Fase 08
- **Estado de Fase 07:** Lista para cierre técnico pendiente de aprobación visual final del usuario.
- **Preparación para Fase 08 (`/nosotros`):** Ruta independiente activa como *Server Component* con `CorporatePageShell`, metadatos propios, `noindex` temporal y cero dependencias de WebGL/`ScrollTrigger`, lista para recibir el contenido institucional validado.
